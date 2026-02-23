'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { borrowBook } from '@/lib/actions/loans'
import { Calendar, AlertCircle, CheckCircle } from 'lucide-react'
import type { Book, Branch } from '@/types/database'

interface BorrowModalProps {
  book: Book & { branch?: Branch | null }
  isOpen: boolean
  onClose: () => void
}

export function BorrowModal({ book, isOpen, onClose }: BorrowModalProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const dueDate = new Date()
  dueDate.setDate(dueDate.getDate() + 14)

  const handleBorrow = async () => {
    setLoading(true)
    setError(null)

    const result = await borrowBook(book.id, book.branch_id)

    setLoading(false)

    if (!result.success) {
      setError(result.error)
      return
    }

    setSuccess(true)
    setTimeout(() => {
      onClose()
      router.refresh()
    }, 1500)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Borrow Book" size="sm">
      {success ? (
        <div className="text-center py-4">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-sage-100 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-sage-600" />
          </div>
          <h3 className="font-serif text-lg font-semibold text-ink-800 mb-2">
            Book Borrowed!
          </h3>
          <p className="text-sm text-ink-500">
            Enjoy your reading! Remember to return by the due date.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="w-20 h-28 bg-leather-100 rounded-lg overflow-hidden flex-shrink-0">
                {book.cover_image_url ? (
                  <img
                    src={book.cover_image_url}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-leather-200" />
                )}
              </div>
              <div>
                <h3 className="font-serif font-semibold text-ink-800">{book.title}</h3>
                <p className="text-sm text-ink-500">{book.author}</p>
                {book.branch && (
                  <p className="text-xs text-ink-400 mt-1">{book.branch.name}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-cream-100 rounded-lg">
              <Calendar className="w-5 h-5 text-leather-500" />
              <div>
                <p className="text-sm font-medium text-ink-700">Due Date</p>
                <p className="text-sm text-ink-500">
                  {dueDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-burgundy-50 rounded-lg text-burgundy-700">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}
          </div>

          <div className="flex gap-3 mt-6">
            <Button onClick={handleBorrow} loading={loading} className="flex-1">
              Confirm Borrow
            </Button>
            <Button variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
          </div>
        </>
      )}
    </Modal>
  )
}
