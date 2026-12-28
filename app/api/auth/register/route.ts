import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { User } from '@/lib/models'
import { handleApiError, signAuthToken } from '@/lib/auth'

export async function POST(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  try {
    const body = await request.json()
    const { email, password, name, age, weight, lastPeriodDate } = body

    if (!name || !age || !weight || !lastPeriodDate) {
      outcome = 'validation_error'
      return NextResponse.json(
        { error: 'Name, age, weight, and lastPeriodDate are required' },
        { status: 400 }
      )
    }

    await connectToDatabase()

    if (email) {
      const existingUser = await User.findOne({ email }).lean()
      if (existingUser) {
        outcome = 'duplicate_email'
        return NextResponse.json({ error: 'User already exists' }, { status: 400 })
      }
    }

    const hashedPassword = password ? await bcrypt.hash(String(password), 10) : undefined

    const user = new User({
      email: email || null,
      ...(hashedPassword ? { password: hashedPassword } : {}),
      name,
      age: Number(age),
      weight: Number(weight),
      lastPeriodDate: new Date(lastPeriodDate),
      isGuest: !email,
    })

    await user.save()

    const token = signAuthToken({
      userId: String(user._id),
      email: user.email ?? null,
    })

    outcome = 'success'
    return NextResponse.json(
      {
        message: 'User created successfully',
        token,
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email ?? null,
          avatar: user.avatar,
          isGuest: user.isGuest,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    return handleApiError('Registration error', error)
  } finally {
    metric('auth.register', 1, { outcome })
    metric('auth.register.duration_ms', performance.now() - startedAt, { outcome })
  }
}
