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
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body?.password === 'string' ? body.password : ''

    if (!email || !password) {
      outcome = 'validation_error'
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    await connectToDatabase()

    const user = await User.findOne({ email }).select('+password')
    if (!user || !user.password) {
      outcome = 'invalid_credentials'
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      outcome = 'invalid_credentials'
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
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
