import { NextRequest, NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { CycleLog, normalizeCycleLog, User } from '@/lib/models'
import { authenticateRequest, handleApiError } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('insights.fetch', 1, { outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    await connectToDatabase()

    const user = await User.findById(auth.user.userId).lean()
    if (!user) {
      outcome = 'not_found'
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const recentDocs = await CycleLog.find({ userId: auth.user.userId })
      .sort({ date: -1 })
      .limit(30)
      .lean()

    const userRecord = user as Record<string, unknown>
    const lastPeriod = new Date(String(userRecord.lastPeriodDate))
    const cycleLength = Number(userRecord.cycleLength || 28)
    const nextPeriod = new Date(lastPeriod.getTime() + cycleLength * 24 * 60 * 60 * 1000)
    const ovulationDate = new Date(lastPeriod.getTime() + (cycleLength / 2) * 24 * 60 * 60 * 1000)

    outcome = 'success'
    return NextResponse.json({
      nextPeriod,
      ovulationDate,
      fertileWindow: {
        start: new Date(ovulationDate.getTime() - 3 * 24 * 60 * 60 * 1000),
        end: new Date(ovulationDate.getTime() + 3 * 24 * 60 * 60 * 1000),
      },
      cyclePhase: 'follicular',
      confidence: 85,
      recentLogs: recentDocs.map((doc) => normalizeCycleLog(doc as Record<string, unknown>)),
    })
  } catch (error) {
    return handleApiError('Insights fetch error', error)
  } finally {
    metric('insights.fetch', 1, { outcome })
    metric('insights.duration_ms', performance.now() - startedAt, { outcome })
  }
}
