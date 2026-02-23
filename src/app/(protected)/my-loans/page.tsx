import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/actions/auth'
import { LoanCard } from '@/components/loans/loan-card'
import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import type { LoanWithRelations } from '@/types/database'

async function getUserLoans(userId: string): Promise<LoanWithRelations[]> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('loans')
    .select(`
      *,
      book:books(id, title, author, cover_image_url),
      branch:branches(id, name)
    `)
    .eq('user_id', userId)
    .order('borrowed_at', { ascending: false })

  return (data || []) as LoanWithRelations[]
}

export const metadata = {
  title: 'My Loans - Mini Library',
}

export default async function MyLoansPage() {
  const user = await getCurrentUser()

  if (!user) {
    return null
  }

  const loans = await getUserLoans(user.id)

  const activeLoans = loans.filter((l) => l.status === 'active')
  const returnedLoans = loans.filter((l) => l.status === 'returned')

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="page-title">My Loans</h1>
        <p className="page-subtitle">
          Track your borrowed books and return them when ready
        </p>
      </div>

      {loans.length > 0 ? (
        <div className="space-y-8">
          {/* Active Loans */}
          {activeLoans.length > 0 && (
            <section>
              <h2 className="section-title">
                Active Loans ({activeLoans.length})
              </h2>
              <div className="space-y-4">
                {activeLoans.map((loan, index) => (
                  <LoanCard key={loan.id} loan={loan} index={index} />
                ))}
              </div>
            </section>
          )}

          {/* Returned Loans */}
          {returnedLoans.length > 0 && (
            <section>
              <h2 className="section-title text-ink-500">
                History ({returnedLoans.length})
              </h2>
              <div className="space-y-4 opacity-75">
                {returnedLoans.map((loan, index) => (
                  <LoanCard key={loan.id} loan={loan} index={index} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <EmptyState
          icon="books"
          title="No loans yet"
          description="You haven't borrowed any books yet. Start exploring our collection!"
          action={
            <Link href="/books">
              <Button>Browse Books</Button>
            </Link>
          }
        />
      )}
    </div>
  )
}
