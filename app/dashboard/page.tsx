'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, Plus, TrendingUp } from 'lucide-react'
import AppShell from '@/components/AppShell'
import CycleCalendar from '@/components/CycleCalendar'
import MoodTracker from '@/components/MoodTracker'
import {
  CycleLogEntry,
  UserProfile,
  fetchCycleLogs,
  getProfile,
  getStoredLogs,
  getStoredProfile,
  hasAuthToken,
} from '@/lib/api'

function calculateCycleDay(lastPeriodDate: string, cycleLength: number) {
  const last = new Date(lastPeriodDate)
  const today = new Date()
  last.setHours(0, 0, 0, 0)
  today.setHours(0, 0, 0, 0)
  const diffMs = today.getTime() - last.getTime()
  const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24))) + 1
  return ((diffDays - 1) % cycleLength) + 1
}

function getCyclePhase(day: number, cycleLength: number, periodLength: number) {
  if (day <= periodLength) return { id: 'menstrual' as const, label: 'Menstrual phase' }
  const ovDay = Math.floor(cycleLength / 2)
  if (day >= ovDay - 1 && day <= ovDay + 1) {
    return { id: 'ovulation' as const, label: 'Ovulation phase' }
  }
  if (day < ovDay - 1) return { id: 'follicular' as const, label: 'Follicular phase' }
  return { id: 'luteal' as const, label: 'Luteal phase' }
}

export default function DashboardPage() {
  const [currentDate] = useState(new Date('2026-12-28T12:00:00Z'))
  const [cycleDay, setCycleDay] = useState(5)
  const [nextPeriod, setNextPeriod] = useState(23)
  const [currentMood, setCurrentMood] = useState('happy')
  const [todayLogged, setTodayLogged] = useState(false)
  const [profile, setProfile] = useState<Partial<UserProfile> | null>(null)
  const [cycleLogs, setCycleLogs] = useState<CycleLogEntry[]>([])
  const [isSynced, setIsSynced] = useState(false)

  useEffect(() => {
    const loadDashboard = async () => {
      const localLogs = getStoredLogs()
      const localProfile = getStoredProfile()

      if (localProfile) {
        setProfile(localProfile)
        if (localProfile.lastPeriodDate) {
          const length = localProfile.cycleLength ?? 28
          const day = calculateCycleDay(localProfile.lastPeriodDate, length)
          setCycleDay(day)
          setNextPeriod(Math.max(1, length - day + 1))
        }
      }

      if (localLogs.length > 0) {
        setCycleLogs(localLogs)
        setTodayLogged(true)
        if (localLogs[0].mood) setCurrentMood(localLogs[0].mood)
      }

      if (!hasAuthToken()) {
        return
      }

      try {
        const profileData = await getProfile()
        setProfile(profileData)

        const day = calculateCycleDay(profileData.lastPeriodDate, profileData.cycleLength)
        setCycleDay(day)
        setNextPeriod(Math.max(1, profileData.cycleLength - day + 1))

        const endDate = new Date().toISOString()
        const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        const logs = await fetchCycleLogs(startDate, endDate)
        setCycleLogs(logs)
        setIsSynced(true)

        const today = new Date().toDateString()
        const todayLog = logs.find((log) => new Date(log.date).toDateString() === today)
        setTodayLogged(Boolean(todayLog))

        if (todayLog?.mood) {
          setCurrentMood(todayLog.mood)
        } else if (logs.length > 0 && logs[0].mood) {
          setCurrentMood(logs[0].mood)
        }
      } catch {
        // Fallback silently to local/sample state when backend API is offline
      }
    }

    loadDashboard()
  }, [])

  const cycleLength = profile?.cycleLength ?? 28
  const periodLength = profile?.periodLength ?? 5
  const phaseInfo = getCyclePhase(cycleDay, cycleLength, periodLength)

  const latestLog = cycleLogs[0]
  const currentFlow = latestLog?.flowIntensity ?? 'Medium'
  const formattedFlow = currentFlow.charAt(0).toUpperCase() + currentFlow.slice(1)
  const formattedMood = currentMood.charAt(0).toUpperCase() + currentMood.slice(1)
  const currentSymptomsCount = todayLogged ? latestLog?.symptoms?.length ?? 0 : 2

  const cycleData = {
    currentDay: cycleDay,
    cycleLength,
    periodLength,
    nextPeriod,
    phase: phaseInfo.id,
    lastPeriodDate: profile?.lastPeriodDate,
  }

  const statCards = [
    { label: 'Current cycle day', value: `${cycleDay}`, meta: `of ${cycleLength} days`, mono: true },
    { label: 'Days to next period', value: `${nextPeriod}`, meta: phaseInfo.label, mono: true },
    { label: 'Flow logged', value: formattedFlow, meta: todayLogged ? 'Recorded' : 'Baseline', mono: false },
    {
      label: 'Active symptoms',
      value: `${currentSymptomsCount}`,
      meta: isSynced ? 'Synced' : 'Local view',
      mono: true,
    },
  ]

  return (
    <AppShell
      title={profile?.name ? `${profile.name}'s cycle overview` : 'Cycle overview'}
      subtitle={`${phaseInfo.label} · Day ${cycleDay} of ${cycleLength}`}
      action={
        <Link href="/log" className="btn-primary py-2 px-4 text-xs sm:text-sm">
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>Log today</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Compact Metric Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat) => (
            <div key={stat.label} className="card-dark p-5">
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
                    {phaseInfo.label} · Next expected period in{' '}
                    <span className="font-mono tabular-nums text-[var(--ink-primary)]">
                      {nextPeriod}
                    </span>{' '}
                    days
                  </p>
                </div>

                <span className="px-2.5 py-1 rounded-md text-xs font-mono tabular-nums bg-[var(--bg-raised)] border border-[color:var(--hairline-strong)] text-[var(--ink-primary)]">
                  Day {cycleDay} / {cycleLength}
                </span>
              </div>

              {/* 28-segment Cycle Bar */}
              <div>
                <div
                  className="grid gap-1"
                  style={{ gridTemplateColumns: `repeat(${cycleLength}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: cycleLength }).map((_, idx) => {
                    const dayNum = idx + 1
                    const isCurrent = dayNum === cycleDay
                    const isCompleted = dayNum < cycleDay
                    const isPeriod = dayNum <= periodLength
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
                <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-muted)] mt-2">
                  <span>Period (Days 1–{periodLength})</span>
                  <span>Ovulation (~Day {Math.floor(cycleLength / 2)})</span>
                  <span>Day {cycleLength}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[color:var(--hairline)]">
                <p className="text-xs text-[var(--ink-secondary)]">
                  Mood right now:{' '}
                  <span className="text-[var(--ink-primary)] font-medium">{formattedMood}</span>
                </p>
                <Link
                  href="/log"
                  className="text-xs font-medium text-[var(--ink-primary)] hover:opacity-80 inline-flex items-center gap-1"
                >
                  <span>Open full daily log</span>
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

              <CycleCalendar currentDate={currentDate} cycleData={cycleData} compact />
            </div>
          </div>

          {/* Right 5 Cols: Mood Tracker + Quick Links */}
          <div className="lg:col-span-5 space-y-6">
            <MoodTracker currentMood={currentMood} onMoodChange={setCurrentMood} />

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
