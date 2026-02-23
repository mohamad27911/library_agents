import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { BookForm } from '@/components/books/book-form'
import { ArrowLeft } from 'lucide-react'

async function getFormData() {
  const supabase = await createClient()

  const [genresResult, branchesResult] = await Promise.all([
    supabase.from('genres').select('*').order('name'),
    supabase.from('branches').select('*').order('name'),
  ])

  return {
    genres: genresResult.data || [],
    branches: branchesResult.data || [],
  }
}

export const metadata = {
  title: 'Add Book - Mini Library',
}

export default async function NewBookPage() {
  const { genres, branches } = await getFormData()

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
        <h1 className="page-title">Add New Book</h1>
        <p className="page-subtitle">
          Add a new book to your catalog
        </p>
      </div>

      <div className="bg-cream-50 rounded-xl shadow-card p-6">
        <BookForm genres={genres} branches={branches} />
      </div>
    </div>
  )
}
