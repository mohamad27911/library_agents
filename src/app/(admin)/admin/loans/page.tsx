import { createClient } from '@/lib/supabase/server'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/empty-state'
import { BookOpen, User, Calendar, Clock } from 'lucide-react'
import Link from 'next/link'
import type { LoanWithRelations } from '@/types/database'

async function getAllLoans(): Promise<LoanWithRelations[]> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('loans')
    .select(`
      *,
      book:books(id, title, author),
      profile:profiles(id, full_name, email),
      branch:branches(id, name)
    `)
    .order('borrowed_at', { ascending: false })

  return (data || []) as LoanWithRelations[]
}

export const metadata = {
  title: 'All Loans - Mini Library',
}

export default async function AdminLoansPage() {
  const loans = await getAllLoans()

  const now = new Date()

  return (
    <div>
      <div className="mb-8">
        <h1 className="page-title">All Loans</h1>
        <p className="page-subtitle">
          View and manage all borrowing activity
        </p>
      </div>

      {loans.length > 0 ? (
        <div className="bg-cream-50 rounded-xl shadow-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-leather-100">
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Book</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Borrower</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Branch</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Borrowed</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Due</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-ink-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => {
                const dueDate = new Date(loan.due_at)
                const isOverdue = loan.status === 'active' && dueDate < now
                const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

                return (
                  <tr key={loan.id} className="border-b border-leather-50 hover:bg-cream-100/50">
                    <td className="px-6 py-4">
                      <Link href={`/books/${loan.book_id}`} className="hover:text-leather-600">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-11 bg-leather-100 rounded flex items-center justify-center">
                            <BookOpen className="w-4 h-4 text-leather-400" />
                          </div>
                          <div>
                            <p className="font-medium text-ink-800">{loan.book?.title}</p>
                            <p className="text-sm text-ink-500">{loan.book?.author}</p>
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-ink-400" />
                        <div>
                          <p className="text-ink-700">{loan.profile?.full_name || 'Unknown'}</p>
                          <p className="text-xs text-ink-400">{loan.profile?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-ink-600">
                      {loan.branch?.name || '—'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-ink-500">
                        <Calendar className="w-4 h-4" />
                        {new Date(loan.borrowed_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-2 ${isOverdue ? 'text-burgundy-600' : 'text-ink-500'}`}>
                        <Clock className="w-4 h-4" />
                        {dueDate.toLocaleDateString()}
                        {loan.status === 'active' && (
                          <span className="text-xs">
                            ({isOverdue ? `${Math.abs(daysUntilDue)}d overdue` : `${daysUntilDue}d left`})
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          loan.status === 'returned'
                            ? 'success'
                            : isOverdue
                            ? 'danger'
                            : 'info'
                        }
                      >
                        {loan.status === 'returned' ? 'Returned' : isOverdue ? 'Overdue' : 'Active'}
                      </Badge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon="books"
          title="No loans yet"
          description="Loans will appear here once members start borrowing books."
        />
      )}
    </div>
  )
}
