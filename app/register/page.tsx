'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import Logo from '@/components/Logo'
import { ApiError, registerUser, saveStoredProfile } from '@/lib/api'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [age, setAge] = useState('')
  const [weight, setWeight] = useState('')
  const [lastPeriodDate, setLastPeriodDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleRegister = async (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !age || !weight || !lastPeriodDate) {
      toast.error('Please complete name, age, weight, and last period date')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await registerUser({
        name: name.trim(),
        email: email.trim() || undefined,
        password: password || undefined,
        age: Number(age),
        weight: Number(weight),
        lastPeriodDate,
      })

      localStorage.setItem('token', response.token)
      localStorage.setItem('user', JSON.stringify(response.user))
      toast.success('Account created')
      router.push('/dashboard')
    } catch (error) {
      if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
        toast.error(error.message)
        return
      }
      saveStoredProfile({
        name: name.trim(),
        email: email.trim() || null,
        age: Number(age),
        weight: Number(weight),
        lastPeriodDate,
      })
      toast.success('Saved locally while database is offline')
      router.push('/dashboard')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--ink-primary)] flex items-center justify-center p-4">
      <div className="w-full max-w-lg card-dark p-6 sm:p-8">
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
          Create account
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] mb-6">
          Set your baseline cycle dates to personalize day counts and period forecasts.
        </p>

        <form onSubmit={handleRegister} className="space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
              Name
            </span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              className="input-surface"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
                Email (optional)
              </span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                className="input-surface"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
                Password (optional)
              </span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Min 6 characters"
                className="input-surface"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
                Age
              </span>
              <input
                type="number"
                value={age}
                onChange={(event) => setAge(event.target.value)}
                placeholder="22"
                className="input-surface font-mono tabular-nums"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
                Weight (kg)
              </span>
              <input
                type="number"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                placeholder="58"
                className="input-surface font-mono tabular-nums"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
              Last period start date
            </span>
            <input
              type="date"
              value={lastPeriodDate}
              onChange={(event) => setLastPeriodDate(event.target.value)}
              className="input-surface font-mono tabular-nums"
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-2.5 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[color:var(--hairline)] flex items-center justify-between text-xs text-[var(--ink-secondary)]">
          <span>
            Already registered?{' '}
            <Link href="/login" className="text-[var(--ink-primary)] underline underline-offset-4">
              Sign in
            </Link>
          </span>
          <Link href="/dashboard" className="hover:text-[var(--ink-primary)] transition-colors">
            Skip for now
          </Link>
        </div>
      </div>
    </div>
  )
}
