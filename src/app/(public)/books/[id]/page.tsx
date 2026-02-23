import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/actions/auth'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BookOpen, Building2, Calendar, User, ArrowLeft } from 'lucide-react'
import { BookDetailClient } from './book-detail-client'
import type { BookWithRelations } from '@/types/database'

interface BookPageProps {
  params: Promise<{ id: string }>
}

async function getBook(id: string): Promise<BookWithRelations | null> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('books')
    .select(`
      *,
      genre:genres(*),
      branch:branches(*)
    `)
    .eq('id', id)
    .eq('is_deleted', false)
    .single()

  return data as BookWithRelations | null
}

export async function generateMetadata({ params }: BookPageProps) {
  const { id } = await params
  const book = await getBook(id)
  
  return {
    title: book ? `${book.title} - Mini Library` : 'Book Not Found',
  }
}

export default async function BookPage({ params }: BookPageProps) {
  const { id } = await params
  const [book, user] = await Promise.all([
    getBook(id),
    getCurrentUser(),
  ])

  if (!book) {
    notFound()
  }

  const isAvailable = book.available_copies > 0

  return (
    <div className="page-container">
      <Link
        href="/books"
        className="inline-flex items-center text-sm text-ink-500 hover:text-ink-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to Books
      </Link>

      <div className="bg-cream-50 rounded-2xl shadow-card overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          {/* Book Cover */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="aspect-[3/4] bg-leather-100">
              {book.cover_image_url ? (
                <img
                  src={book.cover_image_url}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-leather-200 to-leather-300">
                  <BookOpen className="w-24 h-24 text-leather-400" />
                </div>
              )}
            </div>
          </div>

          {/* Book Details */}
          <div className="flex-1 p-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="font-serif text-3xl font-semibold text-ink-800 mb-2">
                  {book.title}
                </h1>
                <p className="text-lg text-ink-500 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  {book.author}
                </p>
              </div>
              <Badge variant={isAvailable ? 'success' : 'danger'} className="text-sm">
                {isAvailable ? `${book.available_copies} of ${book.total_copies} available` : 'Unavailable'}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-3 mb-6">
              {book.genre && (
                <Badge variant="info">{book.genre.name}</Badge>
              )}
              {book.publication_year && (
                <Badge variant="default">
                  <Calendar className="w-3 h-3 mr-1" />
                  {book.publication_year}
                </Badge>
              )}
              {book.branch && (
                <Badge variant="default">
                  <Building2 className="w-3 h-3 mr-1" />
                  {book.branch.name}
                </Badge>
              )}
            </div>

            {book.publisher && (
              <p className="text-sm text-ink-400 mb-4">
                Published by {book.publisher}
              </p>
            )}

            {book.description && (
              <div className="mb-8">
                <h2 className="font-serif text-lg font-semibold text-ink-700 mb-2">
                  Description
                </h2>
                <p className="text-ink-600 leading-relaxed whitespace-pre-line">
                  {book.description}
                </p>
              </div>
            )}

            <div className="pt-6 border-t border-leather-100">
              {user ? (
                isAvailable ? (
                  <BookDetailClient book={book} />
                ) : (
                  <p className="text-ink-500">
                    This book is currently not available for borrowing.
                  </p>
                )
              ) : (
                <div className="flex items-center gap-4">
                  <Link href={`/login?redirect=/books/${book.id}`}>
                    <Button>Sign in to Borrow</Button>
                  </Link>
                  <span className="text-sm text-ink-400">
                    You need an account to borrow books
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
