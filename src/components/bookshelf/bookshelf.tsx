'use client'

import { useMemo } from 'react'
import { ShelfRow } from './shelf-row'
import { EmptyState } from '@/components/ui/empty-state'
import type { Book } from '@/types/database'

interface BookshelfProps {
  books: Book[]
  booksPerShelf?: number
}

export function Bookshelf({ books, booksPerShelf = 12 }: BookshelfProps) {
  const shelves = useMemo(() => {
    const result: Book[][] = []
    for (let i = 0; i < books.length; i += booksPerShelf) {
      result.push(books.slice(i, i + booksPerShelf))
    }
    return result
  }, [books, booksPerShelf])

  if (books.length === 0) {
    return (
      <EmptyState
        icon="books"
        title="No books on the shelf"
        description="The library is empty. Check back later for new additions."
      />
    )
  }

  return (
    <div className="relative">
      {/* Bookshelf frame */}
      <div className="bg-leather-200 rounded-xl p-6 shadow-xl">
        {/* Back panel */}
        <div 
          className="absolute inset-4 bg-leather-100 rounded-lg"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 30%, rgba(139, 94, 52, 0.1) 0%, transparent 50%),
              radial-gradient(circle at 80% 70%, rgba(139, 94, 52, 0.08) 0%, transparent 50%)
            `,
          }}
        />
        
        {/* Shelves */}
        <div className="relative space-y-2">
          {shelves.map((shelfBooks, rowIndex) => (
            <ShelfRow
              key={rowIndex}
              books={shelfBooks}
              startIndex={rowIndex * booksPerShelf}
              rowIndex={rowIndex}
            />
          ))}
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute -bottom-4 left-8 right-8 h-4 bg-leather-400 rounded-b-xl opacity-50" />
      <div className="absolute -bottom-6 left-16 right-16 h-2 bg-leather-500 rounded-b-xl opacity-30" />
    </div>
  )
}
