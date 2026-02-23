'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { GoogleButton } from './google-button'
import { signUp } from '@/lib/actions/auth'
import { AlertCircle, CheckCircle } from 'lucide-react'

export function SignupForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (formData.password.length < 8) {
      setLoading(false)
      setError('Password must be at least 8 characters')
      return
    }

    const result = await signUp(formData.email, formData.password, formData.fullName)

    setLoading(false)

    if (!result.success) {
      setError(result.error)
      return
    }

    setSuccess(true)
  }

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-sage-100 flex items-center justify-center">
          <CheckCircle className="w-8 h-8 text-sage-600" />
        </div>
        <h2 className="font-serif text-xl font-semibold text-ink-800 mb-2">
          Check your email
        </h2>
        <p className="text-ink-500 mb-6">
          We&apos;ve sent a verification link to <strong>{formData.email}</strong>
        </p>
        <Link href="/login">
          <Button variant="secondary">Back to Sign In</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <GoogleButton />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-leather-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-cream-50 text-ink-400">or sign up with email</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 bg-burgundy-50 border border-burgundy-200 rounded-lg text-burgundy-700 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            {error}
          </div>
        )}

        <Input
          label="Full Name"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          required
          placeholder="John Doe"
        />

        <Input
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          required
          placeholder="you@example.com"
        />

        <Input
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          required
          placeholder="••••••••"
        />

        <p className="text-xs text-ink-400">
          Password must be at least 8 characters
        </p>

        <Button type="submit" loading={loading} className="w-full">
          Create Account
        </Button>
      </form>

      <p className="text-center text-sm text-ink-500">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-leather-600 hover:text-leather-700">
          Sign in
        </Link>
      </p>
    </div>
  )
}
