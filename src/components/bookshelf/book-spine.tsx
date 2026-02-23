'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { getBookColorByIndex } from '@/lib/constants'
import type { Book } from '@/types/database'

interface BookSpineProps {
  book: Book
  index: number
}

export function BookSpine({ book, index }: BookSpineProps) {
  const color = getBookColorByIndex(index)
  const height = 140 + (book.title.length % 3) * 20
  const width = 28 + (book.author.length % 4) * 4

  return (
    <motion.div
      initial={{ opacity: 0, rotateY: -90 }}
      animate={{ opacity: 1, rotateY: 0 }}
      transition={{ duration: 0.4, delay: index * 0.02 }}
      whileHover={{ 
        y: -8, 
        rotateY: -5,
        transition: { duration: 0.2 } 
      }}
      className="relative cursor-pointer"
      style={{ perspective: '1000px' }}
    >
      <Link href={`/books/${book.id}`}>
        <div
          className="relative rounded-sm shadow-book overflow-hidden flex flex-col justify-between"
          style={{
            width: `${width}px`,
            height: `${height}px`,
            backgroundColor: color,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Spine highlight */}
          <div
            className="absolute inset-y-0 left-0 w-1 opacity-20"
            style={{
              background: 'linear-gradient(90deg, rgba(255,255,255,0.4) 0%, transparent 100%)',
            }}
          />
          
          {/* Spine shadow */}
          <div
            className="absolute inset-y-0 right-0 w-2 opacity-30"
            style={{
              background: 'linear-gradient(270deg, rgba(0,0,0,0.3) 0%, transparent 100%)',
            }}
          />

          {/* Title */}
          <div 
            className="flex-1 flex items-center justify-center py-3"
            style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
          >
            <span 
              className="text-xs font-medium text-cream-100 line-clamp-1 px-1 transform rotate-180"
              style={{ 
                textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                maxHeight: `${height - 40}px`,
                overflow: 'hidden',
              }}
            >
              {book.title}
            </span>
          </div>

          {/* Bottom decoration */}
          <div className="h-4 bg-black/10" />

          {/* Page edges effect */}
          <div
            className="absolute top-2 bottom-2 right-0 w-0.5"
            style={{
              background: 'repeating-linear-gradient(to bottom, #f5f5f0 0px, #f5f5f0 1px, #e5e5e0 1px, #e5e5e0 2px)',
            }}
          />
        </div>
      </Link>
    </motion.div>
  )
}
