import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

const MAX_FILE_SIZE = 20 * 1024 * 1024
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'application/pdf',
])

function sanitizeFolder(folder: string) {
  const cleaned = folder.replace(/[^a-zA-Z0-9_-]/g, '')
  return cleaned || 'uploads'
}

function sanitizeFileName(name: string) {
  const trimmed = name.trim().split(/[\\/]/).pop() || 'file'
  const dotIndex = trimmed.lastIndexOf('.')
  const base = dotIndex > 0 ? trimmed.slice(0, dotIndex) : trimmed
  const ext = dotIndex > 0 ? trimmed.slice(dotIndex + 1) : ''
  const safeBase = base.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').slice(0, 80) || 'file'
  const safeExt = ext.replace(/[^a-zA-Z0-9]/g, '').slice(0, 10)
  return safeExt ? `${safeBase}.${safeExt}` : safeBase
}

export async function POST(req: NextRequest) {
  try {
    // Check auth - allow any authenticated user
    const supabase = await createClient()
    const { data, error: authError } = await supabase.auth.getUser()
    if (authError || !data?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Parse form data
    const formData = await req.formData()
    const file = formData.get('file') as File
    const folder = sanitizeFolder((formData.get('folder') as string) || 'uploads')

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Please upload an image or PDF.' },
        { status: 400 }
      )
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File is too large. Maximum size is 20 MB.' }, { status: 400 })
    }

    // Upload to Supabase Storage
    const timestamp = Date.now()
    const filename = `${folder}/${timestamp}-${sanitizeFileName(file.name)}`

    const buffer = await file.arrayBuffer()
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('gallery-images')
      .upload(filename, buffer, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) {
      console.error('[v0] Upload error:', uploadError)
      return NextResponse.json({ error: uploadError.message || 'Upload failed' }, { status: 500 })
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('gallery-images')
      .getPublicUrl(uploadData.path)

    return NextResponse.json({ url: publicUrlData.publicUrl })
  } catch (err) {
    console.error('[v0] Upload route error:', err)
    const errorMessage = err instanceof Error ? err.message : 'Server error'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
