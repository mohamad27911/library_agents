'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Calendar, Clock, CheckCircle, AlertTriangle, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { returnBook } from '@/lib/actions/loans'
import type { Loan, Book, Branch } from '@/types/database'

interface LoanCardProps {
  loan: Loan & { book?: Book | null; branch?: Branch | null }
  index?: number
}

export function LoanCard({ loan, index = 0 }: LoanCardProps) {
  const router = useRouter()
  const [returning, setReturning] = useState(false)
  const [returned, setReturned] = useState(loan.status === 'returned')

  const dueDate = new Date(loan.due_at)
  const isOverdue = loan.status === 'active' && dueDate < new Date()
  const daysUntilDue = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

  const handleReturn = async () => {
    setReturning(true)
    const result = await returnBook(loan.id)
    setReturning(false)

    if (result.success) {
      setReturned(true)
      router.refresh()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="bg-cream-50 rounded-xl shadow-card overflow-hidden"
    >
      <div className="flex gap-4 p-4">
        {/* Book cover */}
        <Link href={`/books/${loan.book_id}`} className="flex-shrink-0">
          <div className="w-20 h-28 bg-leather-100 rounded-lg overflow-hidden">
            {loan.book?.cover_image_url ? (
              <img
                src={loan.book.cover_image_url}
                alt={loan.book.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-leather-200">
                <BookOpen className="w-8 h-8 text-leather-400" />
              </div>
            )}
          </div>
        </Link>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link href={`/books/${loan.book_id}`}>
                <h3 className="font-serif font-semibold text-ink-800 hover:text-leather-600 transition-colors line-clamp-1">
                  {loan.book?.title || 'Unknown Book'}
                </h3>
              </Link>
              <p className="text-sm text-ink-500">{loan.book?.author}</p>
              {loan.branch && (
                <p className="text-xs text-ink-400 mt-0.5">{loan.branch.name}</p>
              )}
            </div>
            
            {returned || loan.status === 'returned' ? (
              <Badge variant="success">
                <CheckCircle className="w-3 h-3 mr-1" />
                Returned
              </Badge>
            ) : isOverdue ? (
              <Badge variant="danger">
                <AlertTriangle className="w-3 h-3 mr-1" />
                Overdue
              </Badge>
            ) : (
              <Badge variant="info">Active</Badge>
            )}
          </div>

          <div className="flex items-center gap-4 mt-3 text-sm">
            <div className="flex items-center gap-1.5 text-ink-500">
              <Calendar className="w-4 h-4" />
              <span>
                Borrowed {new Date(loan.borrowed_at).toLocaleDateString()}
              </span>
            </div>
            
            {!returned && loan.status === 'active' && (
              <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-burgundy-600' : 'text-ink-500'}`}>
                <Clock className="w-4 h-4" />
                <span>
                  {isOverdue 
                    ? `${Math.abs(daysUntilDue)} days overdue`
                    : `${daysUntilDue} days left`
                  }
                </span>
              </div>
            )}
          </div>

          {!returned && loan.status === 'active' && (
            <div className="mt-3">
              <Button
                size="sm"
                variant="secondary"
                onClick={handleReturn}
                loading={returning}
              >
                Return Book
              </Button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
