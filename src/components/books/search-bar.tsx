'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface SearchBarProps {
  className?: string
  autoFocus?: boolean
}

export function SearchBar({ className, autoFocus }: SearchBarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')

  const updateSearch = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
        params.set('q', value)
      } else {
        params.delete('q')
      }
      params.delete('page')
      router.push(`/books?${params.toString()}`)
    },
    [router, searchParams]
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      updateSearch(query)
    }, 300)

    return () => clearTimeout(timer)
  }, [query, updateSearch])

  const clearSearch = () => {
    setQuery('')
  }

  return (
    <div className={cn('relative', className)}>
      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <Search className="h-5 w-5 text-ink-400" />
      </div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus={autoFocus}
        placeholder="Search by title, author, genre..."
        className={cn(
          'w-full pl-12 pr-12 py-3 bg-cream-50 border border-leather-200 rounded-xl',
          'text-ink-700 placeholder:text-ink-400',
          'focus:outline-none focus:ring-2 focus:ring-leather-400 focus:border-transparent',
          'transition-all duration-200'
        )}
      />
      {query && (
        <button
          onClick={clearSearch}
          className="absolute inset-y-0 right-0 pr-4 flex items-center"
        >
          <X className="h-5 w-5 text-ink-400 hover:text-ink-600" />
        </button>
      )}
    </div>
  )
}
