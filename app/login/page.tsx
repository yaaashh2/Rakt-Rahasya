'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import Logo from '@/components/Logo'
import { loginUser, setAuthSession } from '@/lib/api'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault()
    if (!email.trim() || !password) {
      toast.error('Please enter your email and password')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await loginUser({ email: email.trim().toLowerCase(), password })
      setAuthSession(response.token, response.user)
      toast.success('Signed in')
      router.push('/dashboard')
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to reach authentication server'
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--ink-primary)] flex items-center justify-center p-4">
      <div className="w-full max-w-md card-dark p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back</span>
          </Link>
          <Logo size="sm" showText={false} />
        </div>

        <h1 className="text-2xl font-medium tracking-tight text-[var(--ink-primary)] mb-2">
          Sign in to Rakt Rahasya
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] mb-6">
          Access your private cycle logs, insights, and reminders from any device.
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
              Email
            </span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="input-surface"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
              Password
            </span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="input-surface"
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-2.5 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[color:var(--hairline)] flex items-center justify-between text-xs text-[var(--ink-secondary)]">
          <span>
            New here?{' '}
            <Link href="/register" className="text-[var(--ink-primary)] underline underline-offset-4">
              Create account
            </Link>
          </span>
          <Link href="/dashboard" className="hover:text-[var(--ink-primary)] transition-colors">
            Back to overview
          </Link>
        </div>
      </div>
    </div>
  )
}
