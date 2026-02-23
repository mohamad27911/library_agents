import { Suspense } from 'react'
import { LoginForm } from '@/components/auth/login-form'

export const metadata = {
  title: 'Sign In - Mini Library',
}

export default function LoginPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-2xl font-semibold text-ink-800 mb-2">
          Welcome back
        </h1>
        <p className="text-ink-500">
          Sign in to your account to continue browsing and borrowing books.
        </p>
      </div>
      <Suspense fallback={<div className="animate-pulse h-10 bg-leather-100 rounded" />}>
        <LoginForm />
      </Suspense>
    </div>
  )
}
