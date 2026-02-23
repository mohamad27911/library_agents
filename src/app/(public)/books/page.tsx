import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { BookCard } from '@/components/books/book-card'
import { SearchBar } from '@/components/books/search-bar'
import { Select } from '@/components/ui/select'
import { EmptyState } from '@/components/ui/empty-state'
import { BookCardSkeleton } from '@/components/ui/skeleton'
import { ITEMS_PER_PAGE } from '@/lib/constants'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { BookWithRelations, Branch, Genre } from '@/types/database'

interface BooksPageProps {
  searchParams: Promise<{
    q?: string
    branch?: string
    genre?: string
    page?: string
  }>
}

async function getBooks(
  query?: string,
  branchId?: string,
  genreId?: string,
  page: number = 1
) {
  const supabase = await createClient()
  const offset = (page - 1) * ITEMS_PER_PAGE

  let booksQuery = supabase
    .from('books')
    .select(`
      *,
      genre:genres(*),
      branch:branches(*)
    `, { count: 'exact' })
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })
    .range(offset, offset + ITEMS_PER_PAGE - 1)

  if (branchId) {
    booksQuery = booksQuery.eq('branch_id', branchId)
  }

  if (genreId) {
    booksQuery = booksQuery.eq('genre_id', genreId)
  }

  if (query) {
    booksQuery = booksQuery.or(`title.ilike.%${query}%,author.ilike.%${query}%,description.ilike.%${query}%`)
  }

  const { data, count } = await booksQuery

  return { books: (data || []) as BookWithRelations[], total: count || 0 }
}

async function getFilters(): Promise<{ branches: Branch[]; genres: Genre[] }> {
  const supabase = await createClient()

  const [branchesResult, genresResult] = await Promise.all([
    supabase.from('branches').select('id, name').order('name'),
    supabase.from('genres').select('id, name').order('name'),
  ])

  return {
    branches: (branchesResult.data || []) as Branch[],
    genres: (genresResult.data || []) as Genre[],
  }
}

export const metadata = {
  title: 'Browse Books - Mini Library',
}

export default async function BooksPage({ searchParams }: BooksPageProps) {
  const params = await searchParams
  const query = params.q
  const branchId = params.branch
  const genreId = params.genre
  const page = parseInt(params.page || '1')

  const [{ books, total }, { branches, genres }] = await Promise.all([
    getBooks(query, branchId, genreId, page),
    getFilters(),
  ])

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE)

  const branchOptions = [
    { value: '', label: 'All Branches' },
    ...branches.map((b) => ({ value: b.id, label: b.name })),
  ]

  const genreOptions = [
    { value: '', label: 'All Genres' },
    ...genres.map((g) => ({ value: g.id, label: g.name })),
  ]

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="page-title">Browse Books</h1>
        <p className="page-subtitle">
          Discover your next great read from our collection
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        <SearchBar className="max-w-2xl" />
        
        <div className="flex flex-wrap gap-4">
          <form className="flex gap-4">
            <div className="w-48">
              <Select
                name="branch"
                options={branchOptions}
                defaultValue={branchId || ''}
              />
            </div>
            <div className="w-48">
              <Select
                name="genre"
                options={genreOptions}
                defaultValue={genreId || ''}
              />
            </div>
          </form>
          
          {(query || branchId || genreId) && (
            <Link href="/books">
              <Button variant="ghost" size="sm">
                Clear filters
              </Button>
            </Link>
          )}
        </div>

        {query && (
          <p className="text-ink-500">
            Showing results for &ldquo;{query}&rdquo;
            <span className="text-ink-400"> ({total} books found)</span>
          </p>
        )}
      </div>

      {/* Books Grid */}
      <Suspense fallback={<BooksGridSkeleton />}>
        {books.length > 0 ? (
          <>
            <div className="card-grid">
              {books.map((book, index) => (
                <BookCard key={book.id} book={book} index={index} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-12">
                <Link
                  href={`/books?${new URLSearchParams({
                    ...(query && { q: query }),
                    ...(branchId && { branch: branchId }),
                    ...(genreId && { genre: genreId }),
                    page: String(page - 1),
                  }).toString()}`}
                  className={page === 1 ? 'pointer-events-none opacity-50' : ''}
                >
                  <Button variant="ghost" size="sm" disabled={page === 1}>
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </Button>
                </Link>
                
                <span className="text-sm text-ink-500">
                  Page {page} of {totalPages}
                </span>
                
                <Link
                  href={`/books?${new URLSearchParams({
                    ...(query && { q: query }),
                    ...(branchId && { branch: branchId }),
                    ...(genreId && { genre: genreId }),
                    page: String(page + 1),
                  }).toString()}`}
                  className={page === totalPages ? 'pointer-events-none opacity-50' : ''}
                >
                  <Button variant="ghost" size="sm" disabled={page === totalPages}>
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon="search"
            title="No books found"
            description={query 
              ? `No books match "${query}". Try a different search term.`
              : 'No books are currently available in the library.'
            }
            action={
              query && (
                <Link href="/books">
                  <Button variant="secondary">Clear Search</Button>
                </Link>
              )
            }
          />
        )}
      </Suspense>
    </div>
  )
}

function BooksGridSkeleton() {
  return (
    <div className="card-grid">
      {Array.from({ length: 8 }).map((_, i) => (
        <BookCardSkeleton key={i} />
      ))}
    </div>
  )
}
