import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseEnv } from './env'

/** Copy Set-Cookie headers from one response to another so redirects don't drop session updates. */
function copyCookies(from: NextResponse, to: NextResponse) {
  from.headers.getSetCookie().forEach((cookie) => {
    to.headers.append('Set-Cookie', cookie)
  })
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const { url, anonKey } = getSupabaseEnv()
  const supabase = createServerClient(
    url,
    anonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const pathname = request.nextUrl.pathname

  // Auth callback must run without redirect so it can set session cookies
  if (pathname === '/callback') {
    return supabaseResponse
  }

  // IMPORTANT: Use getUser() — it validates the JWT server-side and triggers token refresh
  // when expired. getSession() only reads cookies without validation, which causes redirect
  // loops when the JWT expires (middleware sees stale session, but DB queries fail).
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protected routes that require authentication
  const protectedRoutes = ['/dashboard', '/my-loans', '/profile']
  const adminRoutes = ['/admin']
  const authRoutes = ['/login', '/signup']

  // Check if the current path matches any protected routes
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
  const isAdminRoute = adminRoutes.some(route => pathname.startsWith(route))
  const isAuthRoute = authRoutes.some(route => pathname.startsWith(route))

  // Redirect unauthenticated users from protected routes
  if ((isProtectedRoute || isAdminRoute) && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', pathname)
    const res = NextResponse.redirect(url)
    copyCookies(supabaseResponse, res)
    return res
  }

  // Redirect authenticated users from auth routes
  if (isAuthRoute && user) {
    const url = request.nextUrl.clone()
    const redirectTo = url.searchParams.get('redirect') || '/dashboard'
    url.pathname = redirectTo
    url.searchParams.delete('redirect')
    const res = NextResponse.redirect(url)
    copyCookies(supabaseResponse, res)
    return res
  }

  // For admin routes, check if user has admin role
  if (isAdminRoute && user) {
    const { data: profileData } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    const profile = profileData as { role: 'admin' | 'member' } | null
    if (profile?.role !== 'admin') {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      const res = NextResponse.redirect(url)
      copyCookies(supabaseResponse, res)
      return res
    }
  }

  return supabaseResponse
}
