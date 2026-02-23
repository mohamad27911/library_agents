'use server'

import { createClient } from '@/lib/supabase/server'
import type { ActionResult } from '@/types/api'
import type { Branch, BranchInsert, BranchUpdate, UserRole } from '@/types/database'
import { branchSchema } from '@/lib/utils/validation'
import { revalidatePath } from 'next/cache'

export async function createBranch(
  formData: BranchInsert
): Promise<ActionResult<Branch>> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { success: false, error: 'Not authenticated' }
  }

  // Check admin role
  const { data: profileData } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  const profile = profileData as { role: UserRole } | null
  if (profile?.role !== 'admin') {
    return { success: false, error: 'Unauthorized' }
  }

  // Validate input
  const parsed = branchSchema.safeParse(formData)
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message }
  }

  const { data, error } = await supabase
    .from('branches')
    // @ts-expect-error - Supabase client inference fails in server actions; payload is BranchInsert
    .insert(parsed.data)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      return { success: false, error: 'A branch with this name already exists' }
    }
    return { success: false, error: error.message }
  }

  revalidatePath('/admin/branches')
  revalidatePath('/books')

  return { success: true, data }
}

export async function updateBranch(
  id: string,
  formData: BranchUpdate
): Promise<ActionResult<Branch>> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { success: false, error: 'Not authenticated' }
  }

  // Check admin role
  const { data: profileData } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  const profile = profileData as { role: UserRole } | null
  if (profile?.role !== 'admin') {
    return { success: false, error: 'Unauthorized' }
  }

  const { data, error } = await supabase
    .from('branches')
    // @ts-expect-error - Supabase client inference fails in server actions; payload is BranchUpdate
    .update(formData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      return { success: false, error: 'A branch with this name already exists' }
    }
    return { success: false, error: error.message }
  }

  revalidatePath('/admin/branches')

  return { success: true, data }
}

export async function deleteBranch(id: string): Promise<ActionResult<Branch>> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { success: false, error: 'Not authenticated' }
  }

  // Check admin role
  const { data: profileData } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  const profile = profileData as { role: UserRole } | null
  if (profile?.role !== 'admin') {
    return { success: false, error: 'Unauthorized' }
  }

  // Check if branch has books
  const { data: books } = await supabase
    .from('books')
    .select('id')
    .eq('branch_id', id)
    .eq('is_deleted', false)
    .limit(1)

  if (books && books.length > 0) {
    return { success: false, error: 'Cannot delete branch with books. Remove or reassign books first.' }
  }

  const { data, error } = await supabase
    .from('branches')
    .delete()
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath('/admin/branches')

  return { success: true, data }
}

export async function getBranches(): Promise<ActionResult<Branch[]>> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('branches')
    .select('*')
    .order('name')

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, data: data || [] }
}
