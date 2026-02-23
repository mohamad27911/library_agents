import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { BookForm } from '@/components/books/book-form'
import { ArrowLeft } from 'lucide-react'

interface EditBookPageProps {
  params: Promise<{ id: string }>
}

async function getFormData(bookId: string) {
  const supabase = await createClient()

  const [bookResult, genresResult, branchesResult] = await Promise.all([
    supabase.from('books').select('*').eq('id', bookId).single(),
    supabase.from('genres').select('*').order('name'),
    supabase.from('branches').select('*').order('name'),
  ])

  return {
    book: bookResult.data,
    genres: genresResult.data || [],
    branches: branchesResult.data || [],
  }
}

export async function generateMetadata({ params }: EditBookPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('books').select('title').eq('id', id).single()
  const book = data as { title: string } | null

  return {
    title: book ? `Edit ${book.title} - Mini Library` : 'Edit Book',
  }
}

export default async function EditBookPage({ params }: EditBookPageProps) {
  const { id } = await params
  const { book, genres, branches } = await getFormData(id)

  if (!book) {
    notFound()
  }

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/books"
        className="inline-flex items-center text-sm text-ink-500 hover:text-ink-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to Books
      </Link>

      <div className="mb-8">
        <h1 className="page-title">Edit Book</h1>
        <p className="page-subtitle">
          Update book information
        </p>
      </div>

      <div className="bg-cream-50 rounded-xl shadow-card p-6">
        <BookForm book={book} genres={genres} branches={branches} />
      </div>
    </div>
  )
}
