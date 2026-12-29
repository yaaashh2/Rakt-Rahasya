'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import Logo from '@/components/Logo'
import { registerUser, setAuthSession } from '@/lib/api'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [age, setAge] = useState('')
  const [weight, setWeight] = useState('')
  const [cycleLength, setCycleLength] = useState('28')
  const [periodLength, setPeriodLength] = useState('5')
  const [lastPeriodDate, setLastPeriodDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleRegister = async (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !email.trim() || !password || !age || !weight || !lastPeriodDate) {
      toast.error('Please fill in all required fields')
      return
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters long')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await registerUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        age: Number(age),
        weight: Number(weight),
        cycleLength: Number(cycleLength) || 28,
        periodLength: Number(periodLength) || 5,
        lastPeriodDate,
      })

      setAuthSession(response.token, response.user)
      toast.success('Account created')
      router.push('/dashboard')
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to create account right now'
      toast.error(message)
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
          Create your private account
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] mb-6">
          Your cycle data is isolated to your account and synced securely across devices.
        </p>

        <form onSubmit={handleRegister} className="space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
              Name
            </span>
            <input
              required
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              className="input-surface"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
                Email
              </span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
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
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Min 8 characters"
                className="input-surface"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
                Age
              </span>
              <input
                type="number"
                required
                min={10}
                max={100}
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
                required
                min={20}
                max={300}
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                placeholder="58"
                className="input-surface font-mono tabular-nums"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
                Cycle (days)
              </span>
              <input
                type="number"
                required
                min={20}
                max={45}
                value={cycleLength}
                onChange={(event) => setCycleLength(event.target.value)}
                className="input-surface font-mono tabular-nums"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[var(--ink-secondary)] block mb-1.5">
                Period (days)
              </span>
              <input
                type="number"
                required
                min={1}
                max={12}
                value={periodLength}
                onChange={(event) => setPeriodLength(event.target.value)}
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
              required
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
            Back to overview
          </Link>
        </div>
      </div>
    </div>
  )
}
