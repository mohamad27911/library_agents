'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, Search, Menu, X, LogOut, User, LayoutDashboard, BookMarked } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils/cn'
import { Button } from '@/components/ui/button'
import type { Profile } from '@/types/database'
import { signOut } from '@/lib/actions/auth'

interface HeaderProps {
  user: Profile | null
}

export function Header({ user }: HeaderProps) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const publicLinks = [
    { href: '/books', label: 'Browse' },
    { href: '/bookshelf', label: 'Bookshelf' },
  ]

  const userLinks = user
    ? [
        { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/my-loans', label: 'My Loans', icon: BookMarked },
      ]
    : []

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <header className="sticky top-0 z-40 bg-cream-50/95 backdrop-blur-sm border-b border-leather-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-lg bg-leather-600 flex items-center justify-center group-hover:bg-leather-700 transition-colors">
                <BookOpen className="w-5 h-5 text-cream-50" />
              </div>
              <span className="font-serif text-xl font-semibold text-ink-800 hidden sm:block">
                Mini Library
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {publicLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    pathname === link.href
                      ? 'bg-leather-100 text-leather-700'
                      : 'text-ink-600 hover:bg-cream-100 hover:text-ink-800'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/books?search=true"
              className="p-2 rounded-lg text-ink-500 hover:bg-cream-100 hover:text-ink-700 transition-colors"
            >
              <Search className="w-5 h-5" />
            </Link>

            {user ? (
              <div className="hidden md:flex items-center gap-2">
                {user.role === 'admin' && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm">
                      Admin
                    </Button>
                  </Link>
                )}
                <Link href="/profile">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-cream-100 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-leather-200 flex items-center justify-center">
                      {user.avatar_url ? (
                        <img
                          src={user.avatar_url}
                          alt={user.full_name || 'User'}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <User className="w-4 h-4 text-leather-600" />
                      )}
                    </div>
                    <span className="text-sm font-medium text-ink-700">
                      {user.full_name || 'User'}
                    </span>
                  </div>
                </Link>
                <button
                  onClick={handleSignOut}
                  className="p-2 rounded-lg text-ink-500 hover:bg-cream-100 hover:text-ink-700 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">Get Started</Button>
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-ink-500 hover:bg-cream-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-leather-100 bg-cream-50">
          <div className="px-4 py-4 space-y-2">
            {publicLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'block px-3 py-2 rounded-lg text-sm font-medium',
                  pathname === link.href
                    ? 'bg-leather-100 text-leather-700'
                    : 'text-ink-600 hover:bg-cream-100'
                )}
              >
                {link.label}
              </Link>
            ))}
            {userLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium',
                  pathname === link.href
                    ? 'bg-leather-100 text-leather-700'
                    : 'text-ink-600 hover:bg-cream-100'
                )}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-leather-100">
              {user ? (
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium text-burgundy-600 hover:bg-burgundy-50"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              ) : (
                <div className="space-y-2">
                  <Link href="/login" className="block">
                    <Button variant="secondary" className="w-full">
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/signup" className="block">
                    <Button className="w-full">Get Started</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
