'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { deleteBook } from '@/lib/actions/books'
import { Trash2, AlertTriangle } from 'lucide-react'

interface DeleteBookButtonProps {
  bookId: string
  bookTitle: string
}

export function DeleteBookButton({ bookId, bookTitle }: DeleteBookButtonProps) {
  const router = useRouter()
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDelete = async () => {
    setLoading(true)
    setError(null)

    const result = await deleteBook(bookId)

    setLoading(false)

    if (!result.success) {
      setError(result.error)
      return
    }

    setShowModal(false)
    router.refresh()
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setShowModal(true)}>
        <Trash2 className="w-4 h-4 text-burgundy-500" />
      </Button>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Delete Book"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-burgundy-50 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-burgundy-500 flex-shrink-0" />
            <p className="text-sm text-burgundy-700">
              Are you sure you want to delete <strong>{bookTitle}</strong>? This action cannot be undone.
            </p>
          </div>

          {error && (
            <p className="text-sm text-burgundy-600">{error}</p>
          )}

          <div className="flex gap-3">
            <Button
              variant="danger"
              onClick={handleDelete}
              loading={loading}
              className="flex-1"
            >
              Delete Book
            </Button>
            <Button
              variant="ghost"
              onClick={() => setShowModal(false)}
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
