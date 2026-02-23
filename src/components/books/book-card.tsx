'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { Book, Genre, Branch } from '@/types/database'

interface BookCardProps {
  book: Book & { genre?: Genre | null; branch?: Branch | null }
  index?: number
}

export function BookCard({ book, index = 0 }: BookCardProps) {
  const isAvailable = book.available_copies > 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link href={`/books/${book.id}`}>
        <article className="group bg-cream-50 rounded-xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300">
          <div className="relative aspect-[3/4] bg-leather-100 overflow-hidden">
            {book.cover_image_url ? (
              <img
                src={book.cover_image_url}
                alt={book.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-leather-200 to-leather-300">
                <BookOpen className="w-16 h-16 text-leather-400" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            <div className="absolute top-3 right-3">
              <Badge variant={isAvailable ? 'success' : 'danger'}>
                {isAvailable ? `${book.available_copies} available` : 'Unavailable'}
              </Badge>
            </div>
          </div>

          <div className="p-4">
            <h3 className="font-serif font-semibold text-ink-800 line-clamp-2 group-hover:text-leather-600 transition-colors">
              {book.title}
            </h3>
            <p className="text-sm text-ink-500 mt-1">{book.author}</p>
            
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              {book.genre && (
                <Badge variant="info">{book.genre.name}</Badge>
              )}
              {book.publication_year && (
                <span className="text-xs text-ink-400">{book.publication_year}</span>
              )}
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  )
}
