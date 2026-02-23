'use server'

import { createClient } from '@/lib/supabase/server'
import type { ActionResult } from '@/types/api'
import type { Loan } from '@/types/database'
import { revalidatePath } from 'next/cache'

export async function borrowBook(
  bookId: string,
  branchId: string
): Promise<ActionResult<{ loanId: string }>> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { success: false, error: 'Not authenticated' }
  }

  // Use the checkout_book function for atomic operation
  // @ts-expect-error - Supabase client inference fails in server actions; args match checkout_book
  const { data, error } = await supabase.rpc('checkout_book', {
    p_book_id: bookId,
    p_user_id: user.id,
    p_branch_id: branchId,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  const result = (data as { success: boolean; loan_id: string | null; error_message: string | null }[] | null)?.[0]
  if (!result?.success) {
    return { success: false, error: result?.error_message || 'Failed to borrow book' }
  }

  revalidatePath('/books')
  revalidatePath('/bookshelf')
  revalidatePath(`/books/${bookId}`)
  revalidatePath('/my-loans')
  revalidatePath('/dashboard')

  return { success: true, data: { loanId: result.loan_id! } }
}

export async function returnBook(loanId: string): Promise<ActionResult<Loan>> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { success: false, error: 'Not authenticated' }
  }

  // Use the checkin_book function for atomic operation
  // @ts-expect-error - Supabase client inference fails in server actions; args match checkin_book
  const { data, error } = await supabase.rpc('checkin_book', {
    p_loan_id: loanId,
    p_user_id: user.id,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  const result = (data as { success: boolean; error_message: string | null }[] | null)?.[0]
  if (!result?.success) {
    return { success: false, error: result?.error_message || 'Failed to return book' }
  }

  // Fetch the updated loan
  const { data: loanData } = await supabase
    .from('loans')
    .select('*')
    .eq('id', loanId)
    .single()
  const loan = loanData as Loan | null
  if (!loan) {
    return { success: false, error: 'Loan not found' }
  }

  revalidatePath('/books')
  revalidatePath('/bookshelf')
  revalidatePath('/my-loans')
  revalidatePath('/dashboard')
  revalidatePath('/admin/loans')

  return { success: true, data: loan }
}

export async function getMyLoans(): Promise<ActionResult<Loan[]>> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { success: false, error: 'Not authenticated' }
  }

  const { data, error } = await supabase
    .from('loans')
    .select(`
      *,
      book:books(id, title, author, cover_image_url),
      branch:branches(id, name)
    `)
    .eq('user_id', user.id)
    .order('borrowed_at', { ascending: false })

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, data: data || [] }
}
