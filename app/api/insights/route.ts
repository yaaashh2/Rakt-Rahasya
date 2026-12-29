import { NextRequest, NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { CycleLog, normalizeCycleLog, User } from '@/lib/models'
import { authenticateRequest, handleApiError } from '@/lib/auth'
import { calculateCycleMetrics } from '@/lib/cycle'

export const dynamic = 'force-dynamic'

const FLOW_SCORE: Record<string, number> = {
  light: 1,
  medium: 2,
  heavy: 3,
}

const MOOD_SCORE: Record<string, number> = {
  sad: 1,
  stressed: 1,
  anxious: 2,
  irritable: 2,
  tired: 2,
  calm: 3,
  peaceful: 4,
  loved: 4,
  happy: 5,
  energetic: 5,
}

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
      .limit(90)
      .lean()

    const recentLogs = recentDocs.map((doc) => normalizeCycleLog(doc as Record<string, unknown>))
    const userRecord = user as Record<string, unknown>
    const lastPeriodDate = String(userRecord.lastPeriodDate)
    const cycleLength = Number(userRecord.cycleLength || 28)
    const periodLength = Number(userRecord.periodLength || 5)

    const metrics = calculateCycleMetrics(lastPeriodDate, cycleLength, periodLength, new Date())
    const confidence =
      recentLogs.length === 0 ? 0 : Math.min(95, 45 + Math.min(recentLogs.length, 25) * 2)

    const cycleSeries = recentLogs
      .slice(0, 14)
      .reverse()
      .map((log) => ({
        day: new Date(log.date).toLocaleDateString('en-US', {
          timeZone: 'UTC',
          month: 'short',
          day: 'numeric',
        }),
        flow: FLOW_SCORE[log.flowIntensity] ?? 2,
        mood: MOOD_SCORE[log.mood] ?? 3,
        symptoms: log.symptoms.length,
      }))

    const moodCounts = new Map<string, number>()
    const symptomCounts = new Map<string, number>()
    for (const log of recentLogs) {
      const moodLabel = log.mood.charAt(0).toUpperCase() + log.mood.slice(1)
      moodCounts.set(moodLabel, (moodCounts.get(moodLabel) || 0) + 1)
      for (const s of log.symptoms) {
        symptomCounts.set(s, (symptomCounts.get(s) || 0) + 1)
      }
    }

    const moodFrequency = Array.from(moodCounts.entries())
      .map(([mood, count]) => ({ mood, count }))
      .sort((a, b) => b.count - a.count)

    const symptomBreakdown = Array.from(symptomCounts.entries())
      .map(([symptom, count]) => ({
        symptom,
        count,
        frequency: recentLogs.length > 0 ? Math.round((count / recentLogs.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)

    const observations: Array<{ title: string; description: string; tag: string }> = []
    if (metrics) {
      observations.push({
        title: 'Current cycle position',
        description: `Based on your baseline (${metrics.cycleLength}-day cycle, ${metrics.periodLength}-day period), you are on day ${metrics.cycleDay}.`,
        tag: metrics.phaseLabel.replace(' phase', '').replace(' window', ''),
      })
    }
    if (recentLogs.length > 0) {
      observations.push({
        title: 'Recorded history',
        description: `You have saved ${recentLogs.length} daily ${recentLogs.length === 1 ? 'entry' : 'entries'} across your account.`,
        tag: `${recentLogs.length} logs`,
      })
    }
    if (symptomBreakdown.length > 0) {
      const top = symptomBreakdown[0]
      observations.push({
        title: 'Most logged symptom',
        description: `${top.symptom} appears in ${top.frequency}% of your logged entries (${top.count} of ${recentLogs.length}).`,
        tag: 'Observed',
      })
    }
    if (moodFrequency.length > 0) {
      const topMood = moodFrequency[0]
      observations.push({
        title: 'Frequent mood',
        description: `${topMood.mood} is your most frequently recorded mood (${topMood.count} ${topMood.count === 1 ? 'time' : 'times'}).`,
        tag: 'Trend',
      })
    }

    outcome = 'success'
    return NextResponse.json({
      totalLogs: recentLogs.length,
      metrics,
      confidence,
      cycleSeries,
      moodFrequency,
      symptomBreakdown,
      observations,
      recentLogs: recentLogs.slice(0, 10),
    })
  } catch (error) {
    return handleApiError('Insights fetch error', error)
  } finally {
    metric('insights.fetch', 1, { outcome })
    metric('insights.duration_ms', performance.now() - startedAt, { outcome })
  }
}
