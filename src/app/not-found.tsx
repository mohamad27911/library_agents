import Link from 'next/link'
import { BookX } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-100">
      <div className="text-center px-4">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-leather-100 flex items-center justify-center">
          <BookX className="w-12 h-12 text-leather-400" />
        </div>
        <h1 className="font-serif text-4xl font-semibold text-ink-800 mb-2">
          Page Not Found
        </h1>
        <p className="text-ink-500 mb-8 max-w-md mx-auto">
          The page you&apos;re looking for seems to have wandered off the shelves.
        </p>
        <Link href="/">
          <Button>Back to Library</Button>
        </Link>
      </div>
    </div>
  )
}
