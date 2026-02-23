import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/actions/auth'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BookOpen, BookMarked, Clock, ArrowRight, AlertTriangle } from 'lucide-react'
import type { LoanWithRelations } from '@/types/database'

async function getUserStats(userId: string) {
  const supabase = await createClient()

  const [activeLoans, totalLoans] = await Promise.all([
    supabase
      .from('loans')
      .select('*, book:books(id, title, author, cover_image_url)')
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('due_at')
      .limit(5),
    supabase
      .from('loans')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId),
  ])

  const loans = (activeLoans.data || []) as LoanWithRelations[]
  const now = new Date()
  const overdueCount = loans.filter(
    (loan) => new Date(loan.due_at) < now
  ).length

  return {
    activeLoans: loans,
    activeCount: loans.length,
    totalLoans: totalLoans.count || 0,
    overdueCount,
  }
}

export const metadata = {
  title: 'Dashboard - Mini Library',
}

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    return null
  }

  const stats = await getUserStats(user.id)

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="page-title">
          Welcome back, {user.full_name?.split(' ')[0] || 'Reader'}!
        </h1>
        <p className="page-subtitle">
          Here&apos;s what&apos;s happening with your library account
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="flex items-center gap-4 py-6">
            <div className="w-12 h-12 rounded-xl bg-leather-100 flex items-center justify-center">
              <BookMarked className="w-6 h-6 text-leather-600" />
            </div>
            <div>
              <p className="text-2xl font-serif font-semibold text-ink-800">
                {stats.activeCount}
              </p>
              <p className="text-sm text-ink-500">Active Loans</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 py-6">
            <div className="w-12 h-12 rounded-xl bg-sage-100 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-sage-600" />
            </div>
            <div>
              <p className="text-2xl font-serif font-semibold text-ink-800">
                {stats.totalLoans}
              </p>
              <p className="text-sm text-ink-500">Total Books Borrowed</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 py-6">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              stats.overdueCount > 0 ? 'bg-burgundy-100' : 'bg-cream-200'
            }`}>
              {stats.overdueCount > 0 ? (
                <AlertTriangle className="w-6 h-6 text-burgundy-600" />
              ) : (
                <Clock className="w-6 h-6 text-ink-400" />
              )}
            </div>
            <div>
              <p className="text-2xl font-serif font-semibold text-ink-800">
                {stats.overdueCount}
              </p>
              <p className="text-sm text-ink-500">Overdue Books</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Loans */}
      <div className="bg-cream-50 rounded-xl shadow-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title mb-0">Current Loans</h2>
          <Link href="/my-loans">
            <Button variant="ghost" size="sm">
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        {stats.activeLoans.length > 0 ? (
          <div className="space-y-4">
            {stats.activeLoans.map((loan) => {
              const dueDate = new Date(loan.due_at)
              const isOverdue = dueDate < new Date()
              const daysLeft = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

              return (
                <div
                  key={loan.id}
                  className="flex items-center gap-4 p-4 bg-cream-100 rounded-lg"
                >
                  <div className="w-12 h-16 bg-leather-200 rounded overflow-hidden flex-shrink-0">
                    {loan.book?.cover_image_url ? (
                      <img
                        src={loan.book.cover_image_url}
                        alt={loan.book.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-leather-400" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/books/${loan.book_id}`}>
                      <h3 className="font-medium text-ink-800 hover:text-leather-600 line-clamp-1">
                        {loan.book?.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-ink-500">{loan.book?.author}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant={isOverdue ? 'danger' : 'info'}>
                      {isOverdue ? 'Overdue' : `${daysLeft} days left`}
                    </Badge>
                    <p className="text-xs text-ink-400 mt-1">
                      Due {dueDate.toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <BookOpen className="w-12 h-12 text-leather-300 mx-auto mb-3" />
            <p className="text-ink-500 mb-4">You don&apos;t have any active loans</p>
            <Link href="/books">
              <Button variant="secondary">Browse Books</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
