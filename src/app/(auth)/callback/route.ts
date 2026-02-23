import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseEnv } from '@/lib/supabase/env'

/** Cookie options for Next.js response; ensure path is always / so cookies are sent on all routes. */
function toNextCookieOptions(
  options?: Record<string, unknown>
): { path: string; maxAge?: number; sameSite?: 'lax' | 'strict' | 'none'; secure?: boolean; httpOnly?: boolean } {
  const base = { path: '/' as const }
  if (!options) return base
  return {
    ...base,
    path: (options.path as string) || '/',
    maxAge: options.maxAge as number | undefined,
    sameSite: (options.sameSite as 'lax' | 'strict' | 'none') || 'lax',
    secure: options.secure as boolean | undefined,
    httpOnly: options.httpOnly as boolean | undefined,
  }
}

/**
 * Auth callback: exchange code for session and redirect.
 * Session cookies MUST be set on the redirect response with path=/
 * so the next request (e.g. /dashboard) sees the user and avoids redirect loops.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'
  const origin = request.nextUrl.origin

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=auth_error`)
  }

  // Create the redirect response first so we can set cookies on it
  const redirectTo = new URL(next, origin)
  const response = NextResponse.redirect(redirectTo)

  const { url, anonKey } = getSupabaseEnv()
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, toNextCookieOptions(options))
        })
      },
    },
  })

  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=auth_error`)
  }

  return response
}
