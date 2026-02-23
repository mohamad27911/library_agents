/**
 * Supabase env validation. Use this when creating clients so missing vars
 * in production (e.g. Vercel) fail with a clear message.
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const APP_URL = process.env.NEXT_PUBLIC_APP_URL

export function getSupabaseEnv(): { url: string; anonKey: string } {
  if (!SUPABASE_URL?.trim() || !SUPABASE_ANON_KEY?.trim()) {
    throw new Error(
      'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your environment. ' +
        'On Vercel: Project Settings → Environment Variables. ' +
        'See https://supabase.com/dashboard/project/_/settings/api'
    )
  }
  return { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY }
}

/** App URL for OAuth redirects. Must match Vercel production URL and Supabase redirect URLs. */
export function getAppUrl(): string {
  const url = APP_URL?.trim()
  if (!url) {
    throw new Error(
      'NEXT_PUBLIC_APP_URL is not set. Set it to your production URL (e.g. https://your-app.vercel.app) in Vercel Environment Variables.'
    )
  }
  return url.replace(/\/$/, '') // no trailing slash
}
