'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  BookOpen, 
  Building2, 
  Users, 
  BookMarked,
  ArrowLeft
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const adminLinks = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/books', label: 'Books', icon: BookOpen },
  { href: '/admin/branches', label: 'Branches', icon: Building2 },
  { href: '/admin/members', label: 'Members', icon: Users },
  { href: '/admin/loans', label: 'All Loans', icon: BookMarked },
]

export function Sidebar() {
  const pathname = usePathname()

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href
    return pathname.startsWith(href)
  }

  return (
    <aside className="w-64 bg-cream-50 border-r border-leather-100 min-h-[calc(100vh-4rem)]">
      <div className="p-4">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2 text-sm text-ink-500 hover:text-ink-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Library
        </Link>
      </div>

      <nav className="px-3 space-y-1">
        {adminLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              isActive(link.href, link.exact)
                ? 'bg-leather-100 text-leather-700'
                : 'text-ink-600 hover:bg-cream-100 hover:text-ink-800'
            )}
          >
            <link.icon className="w-5 h-5" />
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
