import { createClient } from '@/lib/supabase/server'
import { Bookshelf } from '@/components/bookshelf/bookshelf'
import { Select } from '@/components/ui/select'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { Book, Branch, Genre } from '@/types/database'

interface BookshelfPageProps {
  searchParams: Promise<{
    branch?: string
    genre?: string
  }>
}

async function getBooks(branchId?: string, genreId?: string): Promise<Book[]> {
  const supabase = await createClient()

  let query = supabase
    .from('books')
    .select('*')
    .eq('is_deleted', false)
    .order('title')
    .limit(100)

  if (branchId) {
    query = query.eq('branch_id', branchId)
  }

  if (genreId) {
    query = query.eq('genre_id', genreId)
  }

  const { data } = await query
  return (data || []) as Book[]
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
  title: 'Bookshelf - Mini Library',
}

export default async function BookshelfPage({ searchParams }: BookshelfPageProps) {
  const params = await searchParams
  const branchId = params.branch
  const genreId = params.genre

  const [books, { branches, genres }] = await Promise.all([
    getBooks(branchId, genreId),
    getFilters(),
  ])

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
        <h1 className="page-title">The Bookshelf</h1>
        <p className="page-subtitle">
          A visual representation of our library collection
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap items-center gap-4">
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
        
        {(branchId || genreId) && (
          <Link href="/bookshelf">
            <Button variant="ghost" size="sm">
              Clear filters
            </Button>
          </Link>
        )}

        <span className="text-sm text-ink-400 ml-auto">
          {books.length} books on display
        </span>
      </div>

      {/* Bookshelf */}
      <Bookshelf books={books} />

      <p className="text-center text-sm text-ink-400 mt-8">
        Click on any book spine to view details
      </p>
    </div>
  )
}
