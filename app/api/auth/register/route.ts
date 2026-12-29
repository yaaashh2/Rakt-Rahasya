import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { User } from '@/lib/models'
import { handleApiError, signAuthToken } from '@/lib/auth'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  try {
    const body = await request.json()
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body?.password === 'string' ? body.password : ''
    const age = Number(body?.age)
    const weight = Number(body?.weight)
    const cycleLength = body?.cycleLength !== undefined ? Number(body.cycleLength) : 28
    const periodLength = body?.periodLength !== undefined ? Number(body.periodLength) : 5
    const lastPeriodRaw = typeof body?.lastPeriodDate === 'string' ? body.lastPeriodDate : ''

    if (!name || name.length > 80) {
      outcome = 'validation_error'
      return NextResponse.json({ error: 'Please enter a valid name (1–80 characters).' }, { status: 400 })
    }
    if (!email || !EMAIL_PATTERN.test(email)) {
      outcome = 'validation_error'
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }
    if (!password || password.length < 8) {
      outcome = 'validation_error'
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long.' },
        { status: 400 }
      )
    }
    if (!Number.isFinite(age) || age < 10 || age > 100) {
      outcome = 'validation_error'
      return NextResponse.json({ error: 'Age must be between 10 and 100.' }, { status: 400 })
    }
    if (!Number.isFinite(weight) || weight < 20 || weight > 300) {
      outcome = 'validation_error'
      return NextResponse.json({ error: 'Weight must be between 20 and 300 kg.' }, { status: 400 })
    }
    if (!Number.isFinite(cycleLength) || cycleLength < 20 || cycleLength > 45) {
      outcome = 'validation_error'
      return NextResponse.json({ error: 'Cycle length must be between 20 and 45 days.' }, { status: 400 })
    }
    if (!Number.isFinite(periodLength) || periodLength < 1 || periodLength > 12) {
      outcome = 'validation_error'
      return NextResponse.json({ error: 'Period length must be between 1 and 12 days.' }, { status: 400 })
    }
    const lastPeriodDate = new Date(lastPeriodRaw)
    if (!lastPeriodRaw || Number.isNaN(lastPeriodDate.getTime())) {
      outcome = 'validation_error'
      return NextResponse.json({ error: 'Please provide a valid last period start date.' }, { status: 400 })
    }

    await connectToDatabase()

    const existingUser = await User.findOne({ email }).lean()
    if (existingUser) {
      outcome = 'duplicate_email'
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = new User({
      email,
      password: hashedPassword,
      name,
      age,
      weight,
      cycleLength: Math.round(cycleLength),
      periodLength: Math.round(periodLength),
      lastPeriodDate,
      isGuest: false,
    })

    await user.save()

    const token = signAuthToken({
      userId: String(user._id),
      email: user.email,
    })

    outcome = 'success'
    return NextResponse.json(
      {
        message: 'Account created successfully',
        token,
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          isGuest: false,
        },
      },
      { status: 201 }
    )
  } catch (error: unknown) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      (error as { code?: number }).code === 11000
    ) {
      outcome = 'duplicate_email'
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      )
    }
    return handleApiError('Registration error', error)
  } finally {
    metric('auth.register', 1, { outcome })
    metric('auth.register.duration_ms', performance.now() - startedAt, { outcome })
  }
}
