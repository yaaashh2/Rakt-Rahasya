'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, LogIn, Plus, TrendingUp, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import AppShell from '@/components/AppShell'
import CycleCalendar from '@/components/CycleCalendar'
import MoodTracker from '@/components/MoodTracker'
import {
  CycleLogEntry,
  UserProfile,
  fetchCycleLogs,
  getProfile,
  hasAuthToken,
  saveCycleLog,
} from '@/lib/api'
import { calculateCycleMetrics, todayLocalDateString } from '@/lib/cycle'

export default function DashboardPage() {
  const [today, setToday] = useState<Date | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [signedIn, setSignedIn] = useState(false)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [cycleLogs, setCycleLogs] = useState<CycleLogEntry[]>([])
  const [currentMood, setCurrentMood] = useState('')
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    const now = new Date()
    setToday(now)

    const loadDashboard = async () => {
      if (!hasAuthToken()) {
        setSignedIn(false)
        setProfile(null)
        setCycleLogs([])
        setCurrentMood('')
        setIsLoading(false)
        return
      }

      setSignedIn(true)
      try {
        const [profileData, logs] = await Promise.all([
          getProfile(),
          fetchCycleLogs(
            new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
            now.toISOString()
          ),
        ])

        setProfile(profileData)
        setCycleLogs(logs)

        const todayPrefix = todayLocalDateString(now)
        const todayLog = logs.find((log) => log.date.slice(0, 10) === todayPrefix)
        setCurrentMood(todayLog?.mood || logs[0]?.mood || '')
        setLoadError(null)
      } catch (err) {
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load your account data right now.'
        )
        if (!hasAuthToken()) {
          setSignedIn(false)
        }
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const cycleLength = profile?.cycleLength ?? 28
  const periodLength = profile?.periodLength ?? 5
  const metrics =
    profile?.lastPeriodDate && today
      ? calculateCycleMetrics(profile.lastPeriodDate, cycleLength, periodLength, today)
      : null

  const todayPrefix = today ? todayLocalDateString(today) : ''
  const todayLog = todayPrefix
    ? cycleLogs.find((log) => log.date.slice(0, 10) === todayPrefix) ?? null
    : null
  const latestLog = todayLog ?? cycleLogs[0] ?? null

  const formattedFlow = latestLog?.flowIntensity
    ? latestLog.flowIntensity.charAt(0).toUpperCase() + latestLog.flowIntensity.slice(1)
    : '—'
  const formattedMood = currentMood
    ? currentMood.charAt(0).toUpperCase() + currentMood.slice(1)
    : 'Not logged'
  const symptomsCount = todayLog ? todayLog.symptoms.length : latestLog ? latestLog.symptoms.length : 0

  const handleMoodChange = async (mood: string) => {
    setCurrentMood(mood)
    if (!signedIn || !today) {
      toast('Sign in to save mood check-ins to your account')
      return
    }
    try {
      const flow = latestLog?.flowIntensity ?? 'medium'
      const result = await saveCycleLog({
        date: `${todayLocalDateString(today)}T12:00:00Z`,
        flowIntensity: flow,
        symptoms: todayLog?.symptoms ?? [],
        mood,
        notes: todayLog?.notes ?? '',
        selfCare: todayLog?.selfCare ?? [],
      })
      setCycleLogs((prev) => [
        result.log,
        ...prev.filter((item) => item.date.slice(0, 10) !== result.log.date.slice(0, 10)),
      ])
      toast.success('Mood saved to your account')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save mood right now')
    }
  }

  const statCards = [
    {
      label: 'Current cycle day',
      value: metrics ? `${metrics.cycleDay}` : '—',
      meta: metrics ? `of ${metrics.cycleLength} days` : 'Sign in to track',
      mono: true,
    },
    {
      label: 'Days to next period',
      value: metrics ? `${metrics.nextPeriod}` : '—',
      meta: metrics ? metrics.phaseLabel : 'No baseline yet',
      mono: true,
    },
    {
      label: 'Flow logged',
      value: formattedFlow,
      meta: todayLog ? 'Recorded today' : latestLog ? 'Last logged entry' : 'No entries yet',
      mono: false,
    },
    {
      label: 'Symptoms logged',
      value: latestLog ? `${symptomsCount}` : '—',
      meta: todayLog ? 'Today' : latestLog ? 'Latest entry' : 'No entries yet',
      mono: true,
    },
  ]

  const calendarCycleData = {
    cycleLength,
    periodLength,
    lastPeriodDate: profile?.lastPeriodDate ?? null,
  }

  return (
    <AppShell
      title={profile?.name ? `${profile.name}'s cycle overview` : 'Cycle overview'}
      subtitle={
        metrics
          ? `${metrics.phaseLabel} · Day ${metrics.cycleDay} of ${metrics.cycleLength}`
          : 'Private cycle tracking, forecasts, and health records'
      }
      action={
        signedIn ? (
          <Link href="/log" className="btn-primary py-2 px-4 text-xs sm:text-sm">
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Log today</span>
          </Link>
        ) : (
          <Link href="/register" className="btn-primary py-2 px-4 text-xs sm:text-sm">
            <UserPlus className="w-4 h-4" strokeWidth={1.5} />
            <span>Create account</span>
          </Link>
        )
      }
    >
      <div className="space-y-6">
        {!isLoading && !signedIn && (
          <div className="card-dark border-[color:var(--hairline-strong)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-medium text-[var(--ink-primary)]">
                Your private workspace starts empty
              </h2>
              <p className="text-xs leading-5 text-[var(--ink-secondary)] mt-1">
                Create an account or sign in to track your own cycle, get personalized forecasts, and sync privately across devices.
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Link href="/login" className="btn-secondary py-2 px-4 text-xs sm:text-sm">
                <LogIn className="w-4 h-4" strokeWidth={1.5} />
                <span>Sign in</span>
              </Link>
              <Link href="/register" className="btn-primary py-2 px-4 text-xs sm:text-sm">
                <span>Get started</span>
              </Link>
            </div>
          </div>
        )}

        {loadError && (
          <div className="card-dark border-[color:var(--accent)] text-xs text-[var(--ink-secondary)]">
            {loadError}
          </div>
        )}

        {/* Compact Metric Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {statCards.map((stat) => (
            <div key={stat.label} className="card-dark p-4 sm:p-5">
              <p className="text-xs text-[var(--ink-muted)] mb-2">{stat.label}</p>
              <p
                className={`text-2xl sm:text-3xl font-medium text-[var(--ink-primary)] ${
                  stat.mono ? 'font-mono tabular-nums' : ''
                }`}
              >
                {stat.value}
              </p>
              <p className="text-xs text-[var(--ink-secondary)] mt-1.5">{stat.meta}</p>
            </div>
          ))}
        </div>

        {/* Main 2-column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: Cycle Status + Calendar */}
          <div className="lg:col-span-7 space-y-6">
            <div className="card-dark space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-medium text-[var(--ink-primary)]">
                    Cycle progress
                  </h2>
                  <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                    {metrics ? (
                      <>
                        {metrics.phaseLabel} · Next expected period in{' '}
                        <span className="font-mono tabular-nums text-[var(--ink-primary)]">
                          {metrics.nextPeriod}
                        </span>{' '}
                        days
                      </>
                    ) : (
                      'Add your last period start date in an account to compute predictions'
                    )}
                  </p>
                </div>

                <span className="px-2.5 py-1 rounded-md text-xs font-mono tabular-nums bg-[var(--bg-raised)] border border-[color:var(--hairline-strong)] text-[var(--ink-primary)]">
                  {metrics ? `Day ${metrics.cycleDay} / ${metrics.cycleLength}` : 'No data yet'}
                </span>
              </div>

              {/* Cycle Bar */}
              <div>
                <div
                  className="grid gap-1"
                  style={{ gridTemplateColumns: `repeat(${cycleLength}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: cycleLength }).map((_, idx) => {
                    const dayNum = idx + 1
                    const isCurrent = metrics ? dayNum === metrics.cycleDay : false
                    const isCompleted = metrics ? dayNum < metrics.cycleDay : false
                    const isPeriod = metrics ? dayNum <= periodLength : false
                    return (
                      <div
                        key={dayNum}
                        title={`Day ${dayNum}`}
                        className="h-2.5 rounded-sm transition-colors duration-150"
                        style={{
                          backgroundColor: isCurrent
                            ? 'var(--accent)'
                            : isCompleted
                              ? isPeriod
                                ? 'rgba(229, 72, 77, 0.55)'
                                : 'var(--ink-secondary)'
                              : 'var(--bg-raised)',
                        }}
                      />
                    )
                  })}
                </div>
                <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-[var(--ink-muted)] mt-2">
                  <span>Period (Days 1–{periodLength})</span>
                  <span>
                    Ovulation (~Day {Math.max(periodLength + 1, cycleLength - 14)})
                  </span>
                  <span>Day {cycleLength}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[color:var(--hairline)]">
                <p className="text-xs text-[var(--ink-secondary)]">
                  Mood right now:{' '}
                  <span className="text-[var(--ink-primary)] font-medium">{formattedMood}</span>
                </p>
                <Link
                  href={signedIn ? '/log' : '/login'}
                  className="text-xs font-medium text-[var(--ink-primary)] hover:opacity-80 inline-flex items-center gap-1"
                >
                  <span>{signedIn ? 'Open full daily log' : 'Sign in to log'}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            {/* Calendar Preview */}
            <div className="card-dark space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-medium text-[var(--ink-primary)]">
                  Upcoming cycle days
                </h2>
                <Link
                  href="/calendar"
                  className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
                >
                  Full calendar
                </Link>
              </div>

              {today && (
                <CycleCalendar currentDate={today} cycleData={calendarCycleData} compact />
              )}
            </div>
          </div>

          {/* Right 5 Cols: Mood Tracker + Quick Links */}
          <div className="lg:col-span-5 space-y-6">
            <MoodTracker currentMood={currentMood} onMoodChange={handleMoodChange} />

            <div className="card-dark p-0 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[color:var(--hairline)]">
                <h2 className="text-sm font-medium text-[var(--ink-primary)]">Explore</h2>
              </div>

              <div className="divide-y divide-[color:var(--hairline)]">
                <Link
                  href="/insights"
                  className="px-5 py-4 flex items-center justify-between hover:bg-[var(--bg-raised)]/60 transition-colors duration-150"
                >
                  <div className="flex items-center gap-3">
                    <TrendingUp
                      className="w-[18px] h-[18px] text-[var(--ink-muted)]"
                      strokeWidth={1.5}
                    />
                    <div>
                      <p className="text-sm font-medium text-[var(--ink-primary)]">
                        Insights &amp; predictions
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        View cycle trend chart and forecasts
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                </Link>

                <Link
                  href="/education"
                  className="px-5 py-4 flex items-center justify-between hover:bg-[var(--bg-raised)]/60 transition-colors duration-150"
                >
                  <div className="flex items-center gap-3">
                    <BookOpen
                      className="w-[18px] h-[18px] text-[var(--ink-muted)]"
                      strokeWidth={1.5}
                    />
                    <div>
                      <p className="text-sm font-medium text-[var(--ink-primary)]">
                        Education hub
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        Menstrual hygiene and symptom guides
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
