import { BookOpen } from 'lucide-react'
import Link from 'next/link'

export function Footer() {
  return (
    <footer className="bg-ink-800 text-cream-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-leather-500 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-cream-50" />
              </div>
              <span className="font-serif text-xl font-semibold text-cream-50">
                Mini Library
              </span>
            </Link>
            <p className="text-cream-400 text-sm max-w-md">
              A modern library management system designed to make book discovery 
              and borrowing a delightful experience.
            </p>
          </div>

          <div>
            <h3 className="font-serif font-semibold text-cream-50 mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/books" className="hover:text-cream-50 transition-colors">
                  Browse Books
                </Link>
              </li>
              <li>
                <Link href="/bookshelf" className="hover:text-cream-50 transition-colors">
                  Bookshelf
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-cream-50 transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif font-semibold text-cream-50 mb-4">Account</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/my-loans" className="hover:text-cream-50 transition-colors">
                  My Loans
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-cream-50 transition-colors">
                  Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-ink-700 text-center text-sm text-cream-500">
          <p>&copy; {new Date().getFullYear()} Mini Library. Built with care.</p>
        </div>
      </div>
    </footer>
  )
}
