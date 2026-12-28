import { NextRequest, NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { CycleLog, normalizeCycleLog } from '@/lib/models'
import { authenticateRequest, handleApiError } from '@/lib/auth'

export const dynamic = 'force-dynamic'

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
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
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
    if (!body?.date || !body?.flowIntensity) {
      outcome = 'validation_error'
      return NextResponse.json(
        { error: 'date and flowIntensity are required' },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const cycleLog = new CycleLog({
      userId: auth.user.userId,
      date: new Date(body.date),
      flowIntensity: body.flowIntensity,
      symptoms: Array.isArray(body.symptoms) ? body.symptoms : [],
      mood: body.mood || 'calm',
      notes: body.notes || '',
      selfCare: Array.isArray(body.selfCare) ? body.selfCare : [],
      selfCareActivities: Array.isArray(body.selfCareActivities) ? body.selfCareActivities : [],
    })

    await cycleLog.save()

    outcome = 'success'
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
