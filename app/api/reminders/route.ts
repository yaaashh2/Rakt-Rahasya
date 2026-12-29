import { NextRequest, NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { Reminder } from '@/lib/models'
import { authenticateRequest, handleApiError } from '@/lib/auth'

export const dynamic = 'force-dynamic'

function serializeReminder(doc: Record<string, unknown>) {
  return {
    id: String(doc._id),
    type: String(doc.type || 'custom'),
    title: String(doc.title || ''),
    message: String(doc.message || ''),
    time: String(doc.time || '09:00'),
    frequency: String(doc.frequency || 'Daily'),
    isActive: Boolean(doc.isActive),
    nextTrigger: String(doc.nextTrigger || ''),
  }
}

export async function GET(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('reminders.request', 1, { method: 'GET', outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    await connectToDatabase()
    const docs = await Reminder.find({ userId: auth.user.userId }).sort({ createdAt: -1 }).lean()
    outcome = 'success'
    return NextResponse.json(
      docs.map((doc) => serializeReminder(doc as unknown as Record<string, unknown>))
    )
  } catch (error) {
    return handleApiError('Reminders fetch error', error)
  } finally {
    metric('reminders.request', 1, { method: 'GET', outcome })
    metric('reminders.duration_ms', performance.now() - startedAt, { method: 'GET', outcome })
  }
}

export async function POST(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('reminders.request', 1, { method: 'POST', outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    const body = await request.json()
    const title = typeof body?.title === 'string' ? body.title.trim() : ''
    if (!title || title.length > 100) {
      return NextResponse.json({ error: 'Title must be 1–100 characters.' }, { status: 400 })
    }
    const type = ['period', 'ovulation', 'water', 'self_care', 'custom'].includes(body?.type)
      ? body.type
      : 'custom'
    const frequency = ['Daily', 'Weekly', 'Monthly'].includes(body?.frequency)
      ? body.frequency
      : 'Daily'
    const time =
      typeof body?.time === 'string' && /^\d{2}:\d{2}$/.test(body.time) ? body.time : '09:00'
    const message =
      typeof body?.message === 'string'
        ? body.message.trim().slice(0, 300)
        : 'Scheduled cycle check-in reminder.'
    const nextTrigger =
      typeof body?.nextTrigger === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.nextTrigger)
        ? body.nextTrigger
        : new Date().toISOString().slice(0, 10)

    await connectToDatabase()
    const reminder = new Reminder({
      userId: auth.user.userId,
      type,
      title,
      message,
      time,
      frequency,
      isActive: true,
      nextTrigger,
    })
    await reminder.save()

    outcome = 'success'
    return NextResponse.json(
      { reminder: serializeReminder(reminder.toObject() as unknown as Record<string, unknown>) },
      { status: 201 }
    )
  } catch (error) {
    return handleApiError('Reminder creation error', error)
  } finally {
    metric('reminders.request', 1, { method: 'POST', outcome })
    metric('reminders.duration_ms', performance.now() - startedAt, { method: 'POST', outcome })
  }
}

export async function PATCH(request: NextRequest) {
  const auth = authenticateRequest(request)
  if (auth.errorResponse) return auth.errorResponse

  try {
    const body = await request.json()
    const id = typeof body?.id === 'string' ? body.id : ''
    if (!id) {
      return NextResponse.json({ error: 'Reminder id is required.' }, { status: 400 })
    }
    const updates: Record<string, unknown> = {}
    if (typeof body?.isActive === 'boolean') updates.isActive = body.isActive
    if (typeof body?.title === 'string' && body.title.trim()) updates.title = body.title.trim().slice(0, 100)
    if (typeof body?.time === 'string' && /^\d{2}:\d{2}$/.test(body.time)) updates.time = body.time

    await connectToDatabase()
    const updated = await Reminder.findOneAndUpdate(
      { _id: id, userId: auth.user.userId },
      { $set: updates },
      { new: true }
    ).lean()

    if (!updated) {
      return NextResponse.json({ error: 'Reminder not found.' }, { status: 404 })
    }

    return NextResponse.json({
      reminder: serializeReminder(updated as unknown as Record<string, unknown>),
    })
  } catch (error) {
    return handleApiError('Reminder update error', error)
  }
}

export async function DELETE(request: NextRequest) {
  const auth = authenticateRequest(request)
  if (auth.errorResponse) return auth.errorResponse

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'Reminder id is required.' }, { status: 400 })
    }

    await connectToDatabase()
    const deleted = await Reminder.findOneAndDelete({
      _id: id,
      userId: auth.user.userId,
    }).lean()

    if (!deleted) {
      return NextResponse.json({ error: 'Reminder not found.' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Reminder deleted.' })
  } catch (error) {
    return handleApiError('Reminder deletion error', error)
  }
}
