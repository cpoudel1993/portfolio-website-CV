import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const SUPERADMIN_EMAIL = 'c.poudel1993@gmail.com'

export async function updateSession(request: NextRequest) {
  // Skip middleware for non-protected routes
  if (!request.nextUrl.pathname.startsWith('/protected')) {
    return NextResponse.next()
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(
          cookiesToSet: {
            name: string
            value: string
            options?: Parameters<typeof supabaseResponse.cookies.set>[2]
          }[],
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/login'
    // Preserve where the user was trying to go so we can return them after login
    const next = request.nextUrl.pathname + request.nextUrl.search
    url.searchParams.set('next', next)
    return NextResponse.redirect(url)
  }

  if (user.email !== SUPERADMIN_EMAIL) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/unauthorized'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
