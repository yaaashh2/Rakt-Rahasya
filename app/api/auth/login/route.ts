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
    const { email, password } = body

    if (!email) {
      outcome = 'validation_error'
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    await connectToDatabase()

    const user = await User.findOne({ email }).select('+password')
    if (!user) {
      outcome = 'invalid_credentials'
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    if (user.password) {
      const isMatch = password ? await bcrypt.compare(String(password), user.password) : false
      if (!isMatch) {
        outcome = 'invalid_credentials'
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
      }
    }

    const token = signAuthToken({
      userId: String(user._id),
      email: user.email ?? null,
    })

    outcome = 'success'
    return NextResponse.json({
      message: 'Login successful',
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email ?? null,
        avatar: user.avatar,
        isGuest: user.isGuest,
      },
    })
  } catch (error) {
    return handleApiError('Login error', error)
  } finally {
    metric('auth.login', 1, { outcome })
    metric('auth.login.duration_ms', performance.now() - startedAt, { outcome })
  }
}
