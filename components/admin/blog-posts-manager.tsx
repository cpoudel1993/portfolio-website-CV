'use client'

import { useState, useTransition, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Pencil,
  Trash2,
  Plus,
  Search,
  CheckCircle,
  AlertCircle,
  X,
  Calendar,
  ImagePlus,
  Link2,
  FileUp,
  Upload,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { createBlogPost, updateBlogPost, deleteBlogPost, type BlogPostInput } from '@/app/actions/blog-posts'
import type { BlogPost } from '@/lib/db'

type Status = { type: 'success' | 'error'; message: string } | null

const emptyForm: BlogPostInput = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  cover_image: '',
  tags: [],
  status: 'draft',
  published_at: null,
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function BlogPostsManager({ posts: initialPosts }: { posts: BlogPost[] }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published' | 'archived'>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<BlogPost | null>(null)
  const [form, setForm] = useState<BlogPostInput>(emptyForm)
  const [tagsInput, setTagsInput] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>(null)

  const contentRef = useRef<HTMLTextAreaElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const pdfInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)
  const cursorRef = useRef<{ start: number; end: number } | null>(null)

  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadingPdf, setUploadingPdf] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [linkPanelOpen, setLinkPanelOpen] = useState(false)
  const [linkText, setLinkText] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [linkError, setLinkError] = useState<string | null>(null)

  const posts = initialPosts

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false
      if (search) {
        const q = search.toLowerCase()
        return (
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          (p.excerpt || '').toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q))
        )
      }
      return true
    })
  }, [posts, search, statusFilter])

  const counts = useMemo(
    () => ({
      total: posts.length,
      published: posts.filter((p) => p.status === 'published').length,
      draft: posts.filter((p) => p.status === 'draft').length,
      archived: posts.filter((p) => p.status === 'archived').length,
    }),
    [posts],
  )

  const flash = (s: Status) => {
    setStatus(s)
    if (s) setTimeout(() => setStatus(null), 4000)
  }

  const openNew = () => {
    setEditing(null)
    setForm(emptyForm)
    setTagsInput('')
    resetEditorHelpers()
    setDialogOpen(true)
  }

  const openEdit = (p: BlogPost) => {
    setEditing(p)
    setForm({
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt ?? '',
      content: p.content ?? '',
      cover_image: p.cover_image ?? '',
      tags: p.tags ?? [],
      status: p.status,
      published_at: p.published_at,
    })
    setTagsInput((p.tags ?? []).join(', '))
    resetEditorHelpers()
    setDialogOpen(true)
  }

  const resetEditorHelpers = () => {
    cursorRef.current = null
    setUploadError(null)
    setLinkPanelOpen(false)
    setLinkText('')
    setLinkUrl('')
    setLinkError(null)
  }

  const uploadFile = async (file: File, folder: string) => {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('folder', folder)
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    const result = await res.json()
    if (!res.ok) throw new Error(result.error || 'Upload failed')
    return result.url as string
  }

  const insertMarkdown = (snippet: string, block = true) => {
    const current = contentRef.current?.value ?? form.content ?? ''
    const selection = cursorRef.current ?? { start: current.length, end: current.length }
    const start = Math.min(selection.start, current.length)
    const end = Math.min(selection.end, current.length)
    const before = current.slice(0, start)
    const after = current.slice(end)
    const prefix = block && before && !before.endsWith('\n') ? '\n' : ''
    const suffix = block && after && !after.startsWith('\n') ? '\n' : ''
    const next = `${before}${prefix}${snippet}${suffix}${after}`
    setForm((prev) => ({ ...prev, content: next }))
    const cursor = before.length + prefix.length + snippet.length + suffix.length
    cursorRef.current = { start: cursor, end: cursor }
    requestAnimationFrame(() => {
      const el = contentRef.current
      if (!el) return
      el.focus()
      el.setSelectionRange(cursor, cursor)
    })
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file (JPG, PNG, WebP, GIF).')
      return
    }
    setUploadError(null)
    setUploadingPhoto(true)
    try {
      const url = await uploadFile(file, 'blog')
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[[\]]/g, '').trim() || 'Photo'
      insertMarkdown(`![${alt}](${url})`)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Photo upload failed.')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.type !== 'application/pdf') {
      setUploadError('Please select a PDF file.')
      return
    }
    setUploadError(null)
    setUploadingPdf(true)
    try {
      const url = await uploadFile(file, 'blog')
      const label = file.name.replace(/[[\]]/g, '').trim() || 'PDF document'
      insertMarkdown(`[${label}](${url})`)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'PDF upload failed.')
    } finally {
      setUploadingPdf(false)
    }
  }

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file (JPG, PNG, WebP, GIF).')
      return
    }
    setUploadError(null)
    setUploadingCover(true)
    try {
      const url = await uploadFile(file, 'blog')
      setForm((prev) => ({ ...prev, cover_image: url }))
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Cover image upload failed.')
    } finally {
      setUploadingCover(false)
    }
  }

  const openLinkPanel = () => {
    const el = contentRef.current
    const selected =
      el && el.selectionEnd > el.selectionStart ? el.value.slice(el.selectionStart, el.selectionEnd) : ''
    setLinkText(selected)
    setLinkUrl('')
    setLinkError(null)
    setLinkPanelOpen(true)
  }

  const handleInsertLink = () => {
    const rawUrl = linkUrl.trim()
    if (!rawUrl) {
      setLinkError('Enter a link URL.')
      return
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(rawUrl) && !/^(https?:|mailto:|tel:)/i.test(rawUrl)) {
      setLinkError('Only http(s), mailto, and tel links are allowed.')
      return
    }
    const normalized = /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(rawUrl) ? rawUrl : `https://${rawUrl}`
    const label = (linkText.trim() || normalized).replace(/[[\]]/g, '')
    const safeUrl = normalized
      .replace(/\s/g, '%20')
      .replace(/\(/g, '%28')
      .replace(/\)/g, '%29')
    insertMarkdown(`[${label}](${safeUrl})`, false)
    setLinkPanelOpen(false)
    setLinkText('')
    setLinkUrl('')
    setLinkError(null)
  }

  const handleTitleChange = (val: string) => {
    setForm((prev) => ({
      ...prev,
      title: val,
      slug: editing ? prev.slug : slugify(val),
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      flash({ type: 'error', message: 'Title is required.' })
      return
    }
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    const payload: BlogPostInput = {
      ...form,
      slug: form.slug || slugify(form.title),
      tags,
    }

    startTransition(async () => {
      const result = editing
        ? await updateBlogPost(editing.id, payload)
        : await createBlogPost(payload)
      if (result.success) {
        flash({ type: 'success', message: editing ? 'Post updated.' : 'Post created.' })
        setDialogOpen(false)
        router.refresh()
      } else {
        flash({ type: 'error', message: result.error || 'Operation failed.' })
      }
    })
  }

  const handleDelete = () => {
    if (!deleteId) return
    startTransition(async () => {
      const result = await deleteBlogPost(deleteId)
      if (result.success) {
        flash({ type: 'success', message: 'Post deleted.' })
        setDeleteId(null)
        router.refresh()
      } else {
        flash({ type: 'error', message: result.error || 'Failed to delete.' })
      }
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Blog Posts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Write, edit, and publish content from a single place.
          </p>
        </div>
        <Button onClick={openNew} className="gap-2">
          <Plus className="h-4 w-4" />
          New Post
        </Button>
      </div>

      {status && (
        <div
          className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
            status.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100'
              : 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100'
          }`}
        >
          <div className="flex items-center gap-2">
            {status.type === 'success' ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {status.message}
          </div>
          <button onClick={() => setStatus(null)} className="opacity-60 hover:opacity-100">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total" value={counts.total} />
        <StatCard label="Published" value={counts.published} />
        <StatCard label="Drafts" value={counts.draft} />
        <StatCard label="Archived" value={counts.archived} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by title, slug, excerpt, or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
          <SelectTrigger className="sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 text-left font-medium">Title</th>
                <th className="px-4 py-3 text-left font-medium">Slug</th>
                <th className="px-4 py-3 text-left font-medium">Tags</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Updated</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                    No posts match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium">{p.title}</div>
                      {p.excerpt && (
                        <div className="line-clamp-1 text-xs text-muted-foreground">{p.excerpt}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{p.slug}</code>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(p.tags || []).slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-secondary px-2 py-0.5 text-xs"
                          >
                            {t}
                          </span>
                        ))}
                        {(p.tags || []).length > 3 && (
                          <span className="text-xs text-muted-foreground">
                            +{(p.tags || []).length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(p.updated_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(p)}
                          disabled={isPending}
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteId(p.id)}
                          disabled={isPending}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Post' : 'New Post'}</DialogTitle>
            <DialogDescription>
              All changes are saved to your database and reflected on the public blog.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="My new post"
                  required
                />
              </div>

              <div className="col-span-2">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="my-new-post"
                />
              </div>

              <div className="col-span-2">
                <Label htmlFor="excerpt">Excerpt</Label>
                <Textarea
                  id="excerpt"
                  rows={2}
                  value={form.excerpt ?? ''}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  placeholder="Short summary that appears in the blog list."
                />
              </div>

              <div className="col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="content">Content</Label>
                  <span className="text-xs text-muted-foreground">
                    Markdown · photos, links &amp; PDFs
                  </span>
                </div>
                <div className="mt-1.5 overflow-hidden rounded-lg border border-input">
                  <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/40 px-2 py-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-8 gap-1.5 px-2.5 text-xs"
                      onClick={() => photoInputRef.current?.click()}
                      disabled={uploadingPhoto || uploadingPdf}
                    >
                      {uploadingPhoto ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      {uploadingPhoto ? 'Uploading photo...' : 'Add Photo'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-8 gap-1.5 px-2.5 text-xs"
                      onClick={() => (linkPanelOpen ? setLinkPanelOpen(false) : openLinkPanel())}
                      disabled={uploadingPhoto || uploadingPdf}
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      Add Link
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-8 gap-1.5 px-2.5 text-xs"
                      onClick={() => pdfInputRef.current?.click()}
                      disabled={uploadingPhoto || uploadingPdf}
                    >
                      {uploadingPdf ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <FileUp className="h-3.5 w-3.5" />
                      )}
                      {uploadingPdf ? 'Uploading PDF...' : 'Attach PDF'}
                    </Button>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoUpload}
                    />
                    <input
                      ref={pdfInputRef}
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={handlePdfUpload}
                    />
                  </div>

                  {linkPanelOpen && (
                    <div className="space-y-2 border-b border-border bg-muted/20 px-3 py-3">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <div>
                          <Label htmlFor="link-text" className="text-xs">
                            Link text
                          </Label>
                          <Input
                            id="link-text"
                            value={linkText}
                            onChange={(e) => setLinkText(e.target.value)}
                            placeholder="Read the full article"
                            className="mt-1 h-8"
                          />
                        </div>
                        <div>
                          <Label htmlFor="link-url" className="text-xs">
                            URL
                          </Label>
                          <Input
                            id="link-url"
                            value={linkUrl}
                            onChange={(e) => setLinkUrl(e.target.value)}
                            placeholder="https://..."
                            className="mt-1 h-8"
                          />
                        </div>
                      </div>
                      {linkError && <p className="text-xs text-destructive">{linkError}</p>}
                      <div className="flex gap-2">
                        <Button type="button" size="sm" onClick={handleInsertLink} className="h-8 text-xs">
                          Insert link
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setLinkPanelOpen(false)}
                          className="h-8 text-xs"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  <Textarea
                    id="content"
                    ref={contentRef}
                    rows={10}
                    value={form.content ?? ''}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    onSelect={(e) => {
                      const el = e.currentTarget
                      cursorRef.current = { start: el.selectionStart, end: el.selectionEnd }
                    }}
                    placeholder={'Write your post here...\n\nUse the toolbar above to add photos, links, and PDF attachments.'}
                    className="max-h-80 min-h-48 rounded-none border-0 bg-transparent focus-visible:ring-0"
                  />
                </div>
                {uploadError && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {uploadError}
                  </p>
                )}
              </div>

              <div className="col-span-2">
                <Label htmlFor="cover_image">Cover Image</Label>
                <div className="mt-1.5 flex gap-2">
                  <Input
                    id="cover_image"
                    value={form.cover_image ?? ''}
                    onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
                    placeholder="https://... or upload a photo"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => coverInputRef.current?.click()}
                    disabled={uploadingCover}
                    className="shrink-0 gap-1.5"
                  >
                    {uploadingCover ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    {uploadingCover ? 'Uploading...' : 'Upload'}
                  </Button>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleCoverUpload}
                  />
                </div>
                {form.cover_image && (
                  <div className="mt-2 h-32 w-48 overflow-hidden rounded-lg border border-border bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.cover_image}
                      alt="Cover preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="col-span-2">
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="engineering, nextjs, career"
                />
              </div>

              <div>
                <Label htmlFor="status">Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => setForm({ ...form, status: v as BlogPostInput['status'] })}
                >
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : editing ? 'Save changes' : 'Create post'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this post?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the post from your database and the public site. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: BlogPost['status'] }) {
  const styles =
    status === 'published'
      ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
      : status === 'draft'
        ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
        : 'bg-muted text-muted-foreground'
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${styles}`}>
      {status}
    </span>
  )
}
