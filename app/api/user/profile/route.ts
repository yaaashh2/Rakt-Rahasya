import { NextRequest, NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { User } from '@/lib/models'
import { authenticateRequest, handleApiError } from '@/lib/auth'

export const dynamic = 'force-dynamic'

function serializeUserProfile(user: Record<string, unknown>) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email ?? null,
    avatar: user.avatar,
    age: user.age,
    weight: user.weight,
    cycleLength: user.cycleLength,
    periodLength: user.periodLength,
    lastPeriodDate: user.lastPeriodDate,
    isGuest: user.isGuest,
    preferences: user.preferences,
  }
}

export async function GET(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('profile.request', 1, { method: 'GET', outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    await connectToDatabase()
    const user = await User.findById(auth.user.userId).lean()
    if (!user) {
      outcome = 'not_found'
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    outcome = 'success'
    return NextResponse.json(serializeUserProfile(user as Record<string, unknown>))
  } catch (error) {
    return handleApiError('Profile fetch error', error)
  } finally {
    metric('profile.request', 1, { method: 'GET', outcome })
    metric('profile.duration_ms', performance.now() - startedAt, { method: 'GET', outcome })
  }
}

export async function PUT(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('profile.request', 1, { method: 'PUT', outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    const body = await request.json()
    const allowedFields = [
      'name',
      'avatar',
      'age',
      'weight',
      'cycleLength',
      'periodLength',
      'lastPeriodDate',
      'preferences',
    ]
    const updates: Record<string, unknown> = {}
    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        updates[key] = body[key]
      }
    }

    await connectToDatabase()
    const user = await User.findByIdAndUpdate(
      auth.user.userId,
      { $set: updates },
      { new: true }
    ).lean()

    if (!user) {
      outcome = 'not_found'
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    outcome = 'success'
    return NextResponse.json({
      message: 'Profile updated successfully',
      user: serializeUserProfile(user as Record<string, unknown>),
    })
  } catch (error) {
    return handleApiError('Profile update error', error)
  } finally {
    metric('profile.request', 1, { method: 'PUT', outcome })
    metric('profile.duration_ms', performance.now() - startedAt, { method: 'PUT', outcome })
  }
}
