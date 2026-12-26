import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { identifier, email, password } = await request.json()
    const loginIdentifier = String(identifier ?? email ?? '').trim()

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { error: 'Supabase configuration missing' },
        { status: 500 }
      )
    }

    let loginEmail = loginIdentifier

    if (!loginIdentifier.includes('@')) {
      if (!serviceRoleKey) {
        return NextResponse.json({ error: 'Username login is not configured.' }, { status: 500 })
      }

      const adminClient = createClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
      const { data: profile, error: profileError } = await adminClient
        .from('profiles')
        .select('id')
        .ilike('username', loginIdentifier)
        .maybeSingle()

      if (profileError || !profile) {
        return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 })
      }

      const { data: userData, error: userError } = await adminClient.auth.admin.getUserById(profile.id)
      if (userError || !userData.user?.email) {
        return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 })
      }
      loginEmail = userData.user.email
    }

    const pendingCookies: { name: string; value: string; options: CookieOptions }[] = []
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          pendingCookies.splice(0, pendingCookies.length, ...cookiesToSet)
        },
      },
    })

    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      )
    }

    const response = NextResponse.json(
      {
        success: true,
        user: data.user,
        session: data.session,
      },
      { status: 200 }
    )
    pendingCookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
    return response
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
