'use server'

import { createClient } from '@/lib/supabase/server'
import { getAppUrl } from '@/lib/supabase/env'
import { redirect } from 'next/navigation'
import type { ActionResult } from '@/types/api'
import type { Profile, UserRole } from '@/types/database'

export async function signUp(
  email: string,
  password: string,
  fullName: string
): Promise<ActionResult<{ userId: string }>> {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  })

  if (error) {
    return { success: false, error: error.message }
  }

  if (!data.user) {
    return { success: false, error: 'Failed to create user' }
  }

  return { success: true, data: { userId: data.user.id } }
}

export async function signIn(
  email: string,
  password: string
): Promise<ActionResult<{ userId: string }>> {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  if (!data.user) {
    return { success: false, error: 'Failed to sign in' }
  }

  return { success: true, data: { userId: data.user.id } }
}

export async function signInWithGoogle(): Promise<ActionResult<{ url: string }>> {
  const supabase = await createClient()
  const appUrl = getAppUrl()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${appUrl}/callback`,
    },
  })

  if (error) {
    return { success: false, error: error.message }
  }

  if (!data.url) {
    return { success: false, error: 'Failed to get OAuth URL' }
  }

  return { success: true, data: { url: data.url } }
}

export async function signOut(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function getCurrentUser(): Promise<Profile | null> {
  const supabase = await createClient()

  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) {
    return null
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return profile
}

export async function updateProfile(
  fullName: string
): Promise<ActionResult<Profile>> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { success: false, error: 'Not authenticated' }
  }

  const { data, error } = await supabase
    .from('profiles')
    // @ts-expect-error - Supabase client inference fails in server actions; payload is valid ProfileUpdate
    .update({ full_name: fullName })
    .eq('id', user.id)
    .select()
    .single()

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

export async function updateUserRole(
  userId: string,
  role: 'admin' | 'member'
): Promise<ActionResult<Profile>> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { success: false, error: 'Not authenticated' }
  }

  // Check if current user is admin
  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  const currentProfile = adminProfile as { role: UserRole } | null

  if (currentProfile?.role !== 'admin') {
    return { success: false, error: 'Unauthorized' }
  }

  // Prevent self-demotion
  if (userId === user.id && role !== 'admin') {
    return { success: false, error: 'Cannot demote yourself' }
  }

  const { data, error } = await supabase
    .from('profiles')
    // @ts-expect-error - Supabase client inference fails in server actions; payload is valid ProfileUpdate
    .update({ role })
    .eq('id', userId)
    .select()
    .single()

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, data }
}
