import { SignupForm } from '@/components/auth/signup-form'

export const metadata = {
  title: 'Sign Up - Mini Library',
}

export default function SignupPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-2xl font-semibold text-ink-800 mb-2">
          Create an account
        </h1>
        <p className="text-ink-500">
          Join the library to start discovering and borrowing books.
        </p>
      </div>
      <SignupForm />
    </div>
  )
}
