import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/empty-state'
import { Plus, Edit, Trash2, BookOpen } from 'lucide-react'
import { DeleteBookButton } from './delete-book-button'
import type { BookWithRelations } from '@/types/database'

async function getBooks(): Promise<BookWithRelations[]> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('books')
    .select(`
      *,
      genre:genres(name),
      branch:branches(name)
    `)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })

  return (data || []) as BookWithRelations[]
}

export const metadata = {
  title: 'Manage Books - Mini Library',
}

export default async function AdminBooksPage() {
  const books = await getBooks()

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title">Manage Books</h1>
          <p className="page-subtitle">
            Add, edit, and manage your book catalog
          </p>
        </div>
        <Link href="/admin/books/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Book
          </Button>
        </Link>
      </div>

      {books.length > 0 ? (
        <div className="bg-cream-50 rounded-xl shadow-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-leather-100">
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Book</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Genre</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Branch</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Copies</th>
                <th className="text-right px-6 py-4 text-sm font-medium text-ink-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.id} className="border-b border-leather-50 hover:bg-cream-100/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-14 bg-leather-100 rounded overflow-hidden flex-shrink-0">
                        {book.cover_image_url ? (
                          <img
                            src={book.cover_image_url}
                            alt={book.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-leather-400" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-ink-800">{book.title}</p>
                        <p className="text-sm text-ink-500">{book.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {book.genre ? (
                      <Badge variant="info">{book.genre.name}</Badge>
                    ) : (
                      <span className="text-ink-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-ink-600">
                    {book.branch?.name || '—'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={book.available_copies === 0 ? 'text-burgundy-600' : 'text-ink-600'}>
                      {book.available_copies} / {book.total_copies}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/admin/books/${book.id}/edit`}>
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                      <DeleteBookButton bookId={book.id} bookTitle={book.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon="books"
          title="No books yet"
          description="Start building your catalog by adding your first book."
          action={
            <Link href="/admin/books/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add First Book
              </Button>
            </Link>
          }
        />
      )}
    </div>
  )
}
