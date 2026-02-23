import { cn } from '@/lib/utils/cn'
import { BookOpen, Search, Package } from 'lucide-react'

interface EmptyStateProps {
  icon?: 'books' | 'search' | 'package'
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

const icons = {
  books: BookOpen,
  search: Search,
  package: Package,
}

export function EmptyState({
  icon = 'books',
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const Icon = icons[icon]

  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-4', className)}>
      <div className="w-16 h-16 rounded-full bg-cream-200 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-leather-400" />
      </div>
      <h3 className="text-lg font-serif font-semibold text-ink-700 mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-ink-400 text-center max-w-sm mb-4">{description}</p>
      )}
      {action}
    </div>
  )
}
