import { NextRequest, NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { CycleLog, normalizeCycleLog } from '@/lib/models'
import { authenticateRequest, handleApiError } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const ALLOWED_FLOWS = ['light', 'medium', 'heavy'] as const

export async function GET(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('cycle_logs.request', 1, { method: 'GET', outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    await connectToDatabase()

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const query: Record<string, unknown> = { userId: auth.user.userId }
    if (startDate && endDate) {
      const start = new Date(startDate)
      const end = new Date(endDate)
      if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
        query.date = { $gte: start, $lte: end }
      }
    }

    const docs = await CycleLog.find(query).sort({ date: -1 }).lean()
    const logs = docs.map((doc) => normalizeCycleLog(doc as Record<string, unknown>))

    outcome = 'success'
    return NextResponse.json(logs)
  } catch (error) {
    return handleApiError('Cycle logs fetch error', error)
  } finally {
    metric('cycle_logs.request', 1, { method: 'GET', outcome })
    metric('cycle_logs.duration_ms', performance.now() - startedAt, { method: 'GET', outcome })
  }
}

export async function POST(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('cycle_logs.request', 1, { method: 'POST', outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    const body = await request.json()
    const flowIntensity = body?.flowIntensity
    const parsedDate = new Date(body?.date)

    if (!body?.date || Number.isNaN(parsedDate.getTime())) {
      outcome = 'validation_error'
      return NextResponse.json({ error: 'A valid date is required.' }, { status: 400 })
    }
    if (!ALLOWED_FLOWS.includes(flowIntensity)) {
      outcome = 'validation_error'
      return NextResponse.json(
        { error: 'flowIntensity must be light, medium, or heavy.' },
        { status: 400 }
      )
    }

    const dayStart = new Date(
      Date.UTC(parsedDate.getUTCFullYear(), parsedDate.getUTCMonth(), parsedDate.getUTCDate())
    )
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000)

    const symptoms = Array.isArray(body.symptoms)
      ? body.symptoms.filter((s: unknown) => typeof s === 'string').slice(0, 20)
      : []
    const selfCare = Array.isArray(body.selfCare)
      ? body.selfCare.filter((s: unknown) => typeof s === 'string').slice(0, 20)
      : []
    const mood = typeof body.mood === 'string' && body.mood.trim() ? body.mood.trim().slice(0, 32) : 'calm'
    const notes = typeof body.notes === 'string' ? body.notes.slice(0, 2000) : ''

    await connectToDatabase()

    const existing = await CycleLog.findOne({
      userId: auth.user.userId,
      date: { $gte: dayStart, $lt: dayEnd },
    })

    if (existing) {
      existing.flowIntensity = flowIntensity
      existing.symptoms = symptoms
      existing.mood = mood
      existing.notes = notes
      existing.selfCare = selfCare
      await existing.save()

      outcome = 'updated'
      return NextResponse.json(
        {
          message: 'Cycle log updated successfully',
          log: normalizeCycleLog(existing.toObject() as unknown as Record<string, unknown>),
        },
        { status: 200 }
      )
    }

    const cycleLog = new CycleLog({
      userId: auth.user.userId,
      date: new Date(dayStart.getTime() + 12 * 60 * 60 * 1000),
      flowIntensity,
      symptoms,
      mood,
      notes,
      selfCare,
      selfCareActivities: Array.isArray(body.selfCareActivities) ? body.selfCareActivities : [],
    })

    await cycleLog.save()

    outcome = 'created'
    return NextResponse.json(
      {
        message: 'Cycle log created successfully',
        log: normalizeCycleLog(cycleLog.toObject() as unknown as Record<string, unknown>),
      },
      { status: 201 }
    )
  } catch (error) {
    return handleApiError('Cycle log creation error', error)
  } finally {
    metric('cycle_logs.request', 1, { method: 'POST', outcome })
    metric('cycle_logs.duration_ms', performance.now() - startedAt, { method: 'POST', outcome })
  }
}

export async function DELETE(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('cycle_logs.request', 1, { method: 'DELETE', outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      outcome = 'validation_error'
      return NextResponse.json({ error: 'Log id is required.' }, { status: 400 })
    }

    await connectToDatabase()
    const deleted = await CycleLog.findOneAndDelete({
      _id: id,
      userId: auth.user.userId,
    }).lean()

    if (!deleted) {
      outcome = 'not_found'
      return NextResponse.json({ error: 'Cycle log not found.' }, { status: 404 })
    }

    outcome = 'success'
    return NextResponse.json({ message: 'Cycle log deleted.' })
  } catch (error) {
    return handleApiError('Cycle log deletion error', error)
  } finally {
    metric('cycle_logs.request', 1, { method: 'DELETE', outcome })
    metric('cycle_logs.duration_ms', performance.now() - startedAt, { method: 'DELETE', outcome })
  }
}
