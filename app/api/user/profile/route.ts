import { NextRequest, NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { CommunityPost, CycleLog, Reminder, User } from '@/lib/models'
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
    const updates: Record<string, unknown> = {}

    if (typeof body?.name === 'string') {
      const trimmed = body.name.trim()
      if (!trimmed || trimmed.length > 80) {
        return NextResponse.json({ error: 'Name must be 1–80 characters.' }, { status: 400 })
      }
      updates.name = trimmed
    }
    if (body?.avatar !== undefined) {
      updates.avatar = String(body.avatar).slice(0, 10)
    }
    if (body?.age !== undefined) {
      const age = Number(body.age)
      if (!Number.isFinite(age) || age < 10 || age > 100) {
        return NextResponse.json({ error: 'Age must be between 10 and 100.' }, { status: 400 })
      }
      updates.age = age
    }
    if (body?.weight !== undefined) {
      const weight = Number(body.weight)
      if (!Number.isFinite(weight) || weight < 20 || weight > 300) {
        return NextResponse.json({ error: 'Weight must be between 20 and 300 kg.' }, { status: 400 })
      }
      updates.weight = weight
    }
    if (body?.cycleLength !== undefined) {
      const cycleLength = Number(body.cycleLength)
      if (!Number.isFinite(cycleLength) || cycleLength < 20 || cycleLength > 45) {
        return NextResponse.json(
          { error: 'Cycle length must be between 20 and 45 days.' },
          { status: 400 }
        )
      }
      updates.cycleLength = Math.round(cycleLength)
    }
    if (body?.periodLength !== undefined) {
      const periodLength = Number(body.periodLength)
      if (!Number.isFinite(periodLength) || periodLength < 1 || periodLength > 12) {
        return NextResponse.json(
          { error: 'Period length must be between 1 and 12 days.' },
          { status: 400 }
        )
      }
      updates.periodLength = Math.round(periodLength)
    }
    if (body?.lastPeriodDate !== undefined) {
      const parsedDate = new Date(body.lastPeriodDate)
      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json({ error: 'Invalid last period date.' }, { status: 400 })
      }
      updates.lastPeriodDate = parsedDate
    }

    if (body?.preferences && typeof body.preferences === 'object') {
      const prefs = body.preferences as Record<string, unknown>
      if (typeof prefs.theme === 'string' && ['dark', 'light'].includes(prefs.theme)) {
        updates['preferences.theme'] = prefs.theme
      }
      if (typeof prefs.language === 'string' && ['en', 'hi'].includes(prefs.language)) {
        updates['preferences.language'] = prefs.language
      }
      if (prefs.notifications && typeof prefs.notifications === 'object') {
        const notifs = prefs.notifications as Record<string, unknown>
        const boolKeys = [
          'periodReminder',
          'ovulationReminder',
          'waterReminder',
          'selfCareReminder',
          'productRefillReminder',
        ]
        for (const k of boolKeys) {
          if (typeof notifs[k] === 'boolean') {
            updates[`preferences.notifications.${k}`] = notifs[k]
          }
        }
        if (typeof notifs.reminderTime === 'string' && /^\d{2}:\d{2}$/.test(notifs.reminderTime)) {
          updates['preferences.notifications.reminderTime'] = notifs.reminderTime
        }
      }
      if (prefs.privacy && typeof prefs.privacy === 'object') {
        const privacy = prefs.privacy as Record<string, unknown>
        for (const k of ['dataSharing', 'anonymousMode', 'locationSharing']) {
          if (typeof privacy[k] === 'boolean') {
            updates[`preferences.privacy.${k}`] = privacy[k]
          }
        }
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

export async function DELETE(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('profile.request', 1, { method: 'DELETE', outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    await connectToDatabase()
    const userId = auth.user.userId

    await Promise.all([
      CycleLog.deleteMany({ userId }),
      Reminder.deleteMany({ userId }),
      CommunityPost.deleteMany({ userId }),
      CommunityPost.updateMany(
        {},
        {
          $pull: {
            likedBy: userId,
            comments: { userId },
          },
        }
      ),
    ])

    const deleted = await User.findByIdAndDelete(userId).lean()
    if (!deleted) {
      outcome = 'not_found'
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    outcome = 'success'
    return NextResponse.json({ message: 'Account and associated data deleted permanently.' })
  } catch (error) {
    return handleApiError('Profile deletion error', error)
  } finally {
    metric('profile.request', 1, { method: 'DELETE', outcome })
    metric('profile.duration_ms', performance.now() - startedAt, { method: 'DELETE', outcome })
  }
}
