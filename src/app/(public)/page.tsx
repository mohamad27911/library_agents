import Link from 'next/link'
import { ArrowRight, BookOpen, Search, Users, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'

async function getStats() {
  const supabase = await createClient()
  
  const [booksResult, branchesResult] = await Promise.all([
    supabase.from('books').select('id', { count: 'exact', head: true }).eq('is_deleted', false),
    supabase.from('branches').select('id', { count: 'exact', head: true }),
  ])

  return {
    books: booksResult.count || 0,
    branches: branchesResult.count || 0,
  }
}

export default async function HomePage() {
  const stats = await getStats()

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-cream-50 to-cream-100">
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%238B5E34' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          }}
        />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-ink-800 mb-6 text-balance">
              Discover Your Next
              <span className="text-leather-600"> Great Read</span>
            </h1>
            <p className="text-lg sm:text-xl text-ink-500 mb-10 max-w-2xl mx-auto text-balance">
              Browse our collection of books across multiple branches. 
              Borrow with a click, return when ready. Reading made simple.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/books">
                <Button size="lg" className="min-w-[180px]">
                  Browse Collection
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/bookshelf">
                <Button variant="secondary" size="lg" className="min-w-[180px]">
                  View Bookshelf
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-cream-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl font-semibold text-ink-800 mb-4">
              Why Mini Library?
            </h2>
            <p className="text-ink-500 max-w-2xl mx-auto">
              A modern approach to library management, designed for simplicity and delight.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={BookOpen}
              title="Rich Collection"
              description="Browse through our carefully curated catalog of books across various genres."
            />
            <FeatureCard
              icon={Search}
              title="Smart Search"
              description="Find books quickly with our intelligent search that understands what you're looking for."
            />
            <FeatureCard
              icon={Users}
              title="Multi-Branch"
              description="Access books from multiple library branches, all in one place."
            />
            <FeatureCard
              icon={Clock}
              title="14-Day Loans"
              description="Generous loan periods give you plenty of time to enjoy your reading."
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-leather-600 text-cream-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <StatCard number={stats.books} label="Books Available" />
            <StatCard number={stats.branches} label="Library Branches" />
            <StatCard number={20} label="Book Genres" />
            <StatCard number={14} label="Day Loan Period" />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-cream-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-serif text-3xl font-semibold text-ink-800 mb-4">
            Ready to Start Reading?
          </h2>
          <p className="text-ink-500 mb-8">
            Create a free account and start borrowing books from our collection today.
          </p>
          <Link href="/signup">
            <Button size="lg">
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}

function FeatureCard({ 
  icon: Icon, 
  title, 
  description 
}: { 
  icon: React.ElementType
  title: string
  description: string 
}) {
  return (
    <div className="bg-cream-100 rounded-xl p-6 text-center hover:shadow-card transition-shadow duration-300">
      <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-leather-100 flex items-center justify-center">
        <Icon className="w-7 h-7 text-leather-600" />
      </div>
      <h3 className="font-serif text-lg font-semibold text-ink-800 mb-2">{title}</h3>
      <p className="text-ink-500 text-sm">{description}</p>
    </div>
  )
}

function StatCard({ number, label }: { number: number; label: string }) {
  return (
    <div>
      <div className="font-serif text-4xl lg:text-5xl font-semibold mb-2">
        {number.toLocaleString()}+
      </div>
      <div className="text-cream-300 text-sm uppercase tracking-wide">{label}</div>
    </div>
  )
}
