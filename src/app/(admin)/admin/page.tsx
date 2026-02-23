import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { BookOpen, Building2, Users, BookMarked } from 'lucide-react'

async function getAdminStats() {
  const supabase = await createClient()

  const [books, branches, users, activeLoans] = await Promise.all([
    supabase.from('books').select('id', { count: 'exact', head: true }).eq('is_deleted', false),
    supabase.from('branches').select('id', { count: 'exact', head: true }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('loans').select('id', { count: 'exact', head: true }).eq('status', 'active'),
  ])

  return {
    books: books.count || 0,
    branches: branches.count || 0,
    users: users.count || 0,
    activeLoans: activeLoans.count || 0,
  }
}

export const metadata = {
  title: 'Admin Dashboard - Mini Library',
}

export default async function AdminDashboardPage() {
  const stats = await getAdminStats()

  const statCards = [
    { label: 'Total Books', value: stats.books, icon: BookOpen, color: 'leather' },
    { label: 'Branches', value: stats.branches, icon: Building2, color: 'sage' },
    { label: 'Members', value: stats.users, icon: Users, color: 'ink' },
    { label: 'Active Loans', value: stats.activeLoans, icon: BookMarked, color: 'burgundy' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">
          Overview of your library system
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 py-6">
              <div className={`w-14 h-14 rounded-xl bg-${stat.color}-100 flex items-center justify-center`}>
                <stat.icon className={`w-7 h-7 text-${stat.color}-600`} />
              </div>
              <div>
                <p className="text-3xl font-serif font-semibold text-ink-800">
                  {stat.value}
                </p>
                <p className="text-sm text-ink-500">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
