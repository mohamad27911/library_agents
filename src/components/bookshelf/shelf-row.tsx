'use client'

import { motion } from 'framer-motion'
import { BookSpine } from './book-spine'
import type { Book } from '@/types/database'

interface ShelfRowProps {
  books: Book[]
  startIndex: number
  rowIndex: number
}

export function ShelfRow({ books, startIndex, rowIndex }: ShelfRowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: rowIndex * 0.1 }}
      className="relative"
    >
      {/* Shelf back */}
      <div className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-leather-300 to-leather-400 rounded-sm" />
      
      {/* Books container */}
      <div className="relative flex items-end gap-1 px-4 pt-4 pb-2 min-h-[180px]">
        {books.map((book, i) => (
          <BookSpine key={book.id} book={book} index={startIndex + i} />
        ))}
        
        {/* Bookends if few books */}
        {books.length < 8 && (
          <div className="ml-auto w-4 h-32 bg-leather-700 rounded-sm shadow-md" />
        )}
      </div>
      
      {/* Shelf board */}
      <div className="relative h-6 bg-gradient-to-b from-leather-500 to-leather-600 rounded-b-sm shadow-shelf">
        {/* Wood grain texture */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `repeating-linear-gradient(
              90deg,
              transparent 0px,
              transparent 20px,
              rgba(0,0,0,0.1) 20px,
              rgba(0,0,0,0.1) 21px
            )`,
          }}
        />
        
        {/* Shelf edge highlight */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-b from-white/20 to-transparent" />
        
        {/* Shelf shadow */}
        <div className="absolute inset-x-0 -bottom-2 h-2 bg-gradient-to-b from-black/10 to-transparent" />
      </div>
    </motion.div>
  )
}
