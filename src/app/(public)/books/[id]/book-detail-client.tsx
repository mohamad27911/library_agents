'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { BorrowModal } from '@/components/books/borrow-modal'
import type { Book, Branch } from '@/types/database'

interface BookDetailClientProps {
  book: Book & { branch?: Branch | null }
}

export function BookDetailClient({ book }: BookDetailClientProps) {
  const [showModal, setShowModal] = useState(false)

  return (
    <>
      <Button onClick={() => setShowModal(true)}>
        Borrow This Book
      </Button>
      
      <BorrowModal
        book={book}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </>
  )
}
