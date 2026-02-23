'use server'

import { createClient } from '@/lib/supabase/server'
import type { ActionResult } from '@/types/api'
import type { Book, BookInsert, BookUpdate, UserRole } from '@/types/database'
import { bookSchema } from '@/lib/utils/validation'
import { revalidatePath } from 'next/cache'

export async function createBook(
  formData: BookInsert
): Promise<ActionResult<Book>> {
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
  const parsed = bookSchema.safeParse(formData)
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message }
  }

  const bookData: BookInsert = {
    ...parsed.data,
    available_copies: parsed.data.total_copies,
    cover_image_url: parsed.data.cover_image_url || null,
    genre_id: parsed.data.genre_id || null,
  }

  const { data, error } = await supabase
    .from('books')
    // @ts-expect-error - Supabase client inference fails in server actions; payload is BookInsert
    .insert(bookData)
    .select()
    .single()

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath('/books')
  revalidatePath('/bookshelf')
  revalidatePath('/admin/books')

  return { success: true, data }
}

export async function updateBook(
  id: string,
  formData: BookUpdate
): Promise<ActionResult<Book>> {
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

  // Get current book to calculate available copies
  const { data: currentBookData } = await supabase
    .from('books')
    .select('total_copies, available_copies')
    .eq('id', id)
    .single()
  const currentBook = currentBookData as { total_copies: number; available_copies: number } | null
  if (!currentBook) {
    return { success: false, error: 'Book not found' }
  }

  // Calculate new available copies if total_copies changed
  let updateData: BookUpdate = { ...formData }
  if (formData.total_copies !== undefined) {
    const copiesDiff = formData.total_copies - currentBook.total_copies
    const newAvailable = currentBook.available_copies + copiesDiff
    if (newAvailable < 0) {
      return { success: false, error: 'Cannot reduce copies below currently loaned amount' }
    }
    updateData.available_copies = newAvailable
  }

  const { data, error } = await supabase
    .from('books')
    // @ts-expect-error - Supabase client inference fails in server actions; payload is BookUpdate
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath('/books')
  revalidatePath('/bookshelf')
  revalidatePath(`/books/${id}`)
  revalidatePath('/admin/books')

  return { success: true, data }
}

export async function deleteBook(id: string): Promise<ActionResult<Book>> {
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

  // Check if book has active loans
  const { data: activeLoans } = await supabase
    .from('loans')
    .select('id')
    .eq('book_id', id)
    .eq('status', 'active')
    .limit(1)

  if (activeLoans && activeLoans.length > 0) {
    return { success: false, error: 'Cannot delete book with active loans' }
  }

  // Soft delete
  const { data, error } = await supabase
    .from('books')
    // @ts-expect-error - Supabase client inference fails in server actions
    .update({ is_deleted: true })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath('/books')
  revalidatePath('/bookshelf')
  revalidatePath('/admin/books')

  return { success: true, data }
}
