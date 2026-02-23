import Link from 'next/link'
import { BookOpen } from 'lucide-react'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex">
      {/* Left side - decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-leather-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-leather-500 to-leather-800" />
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        
        <div className="relative z-10 flex flex-col justify-between p-12 text-cream-50">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-cream-50/20 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <span className="font-serif text-2xl font-semibold">Mini Library</span>
          </Link>
          
          <div>
            <blockquote className="text-2xl font-serif italic text-cream-100 mb-4">
              &ldquo;A room without books is like a body without a soul.&rdquo;
            </blockquote>
            <cite className="text-cream-300">— Marcus Tullius Cicero</cite>
          </div>
          
          <div className="text-cream-400 text-sm">
            &copy; {new Date().getFullYear()} Mini Library
          </div>
        </div>
      </div>

      {/* Right side - form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-cream-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-leather-600 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-cream-50" />
              </div>
              <span className="font-serif text-xl font-semibold text-ink-800">
                Mini Library
              </span>
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
