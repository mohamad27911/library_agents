'use client'

import { forwardRef } from 'react'
import { cn } from '@/lib/utils/cn'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-ink-600 mb-1.5"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            'w-full px-4 py-2.5 bg-cream-50 border border-leather-200 rounded-lg',
            'text-ink-700 placeholder:text-ink-300',
            'focus:outline-none focus:ring-2 focus:ring-leather-400 focus:border-transparent',
            'transition-all duration-200 resize-none',
            error && 'border-burgundy-400 focus:ring-burgundy-400',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-sm text-burgundy-500">{error}</p>
        )}
      </div>
    )
  }
)

Textarea.displayName = 'Textarea'

export { Textarea }
