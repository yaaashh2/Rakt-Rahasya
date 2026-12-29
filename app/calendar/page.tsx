'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import AppShell from '@/components/AppShell'
import CycleCalendar from '@/components/CycleCalendar'
import DayLogModal from '@/components/DayLogModal'
import {
  CycleLogEntry,
  UserProfile,
  deleteCycleLog,
  fetchCycleLogs,
  getProfile,
  hasAuthToken,
} from '@/lib/api'
import { calculateCycleMetrics, formatIsoDateShort } from '@/lib/cycle'

function capitalize(value: string) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : 'Neutral'
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState<Date | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [showLogModal, setShowLogModal] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [recentLogs, setRecentLogs] = useState<CycleLogEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const now = new Date()
    setCurrentDate(now)
    setSelectedDate(now)

    if (!hasAuthToken()) {
      setSignedIn(false)
      setIsLoading(false)
      return
    }

    setSignedIn(true)
    Promise.all([getProfile(), fetchCycleLogs()])
      .then(([profileData, logs]) => {
        setProfile(profileData)
        setRecentLogs(logs)
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : 'Unable to load calendar data')
      })
      .finally(() => setIsLoading(false))
  }, [])

  const cycleLength = profile?.cycleLength ?? 28
  const periodLength = profile?.periodLength ?? 5
  const metrics =
    profile?.lastPeriodDate && currentDate
      ? calculateCycleMetrics(profile.lastPeriodDate, cycleLength, periodLength, currentDate)
      : null

  const cycleData = {
    cycleLength,
    periodLength,
    lastPeriodDate: profile?.lastPeriodDate ?? null,
  }

  const handleDateSelect = (date: Date) => {
    if (!signedIn) {
      toast('Sign in to log entries on your calendar')
      return
    }
    setSelectedDate(date)
    setShowLogModal(true)
  }

  const handleLogComplete = (savedLog?: CycleLogEntry) => {
    if (savedLog) {
      setRecentLogs((prev) =>
        [savedLog, ...prev.filter((i) => i.date.slice(0, 10) !== savedLog.date.slice(0, 10))].sort(
          (a, b) => b.date.localeCompare(a.date)
        )
      )
    }
    setShowLogModal(false)
  }

  const handleDeleteLog = async (id: string) => {
    try {
      await deleteCycleLog(id)
      setRecentLogs((prev) => prev.filter((item) => item._id !== id))
      toast.success('Entry deleted')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete entry')
    }
  }

  return (
    <AppShell
      title="Cycle calendar"
      subtitle="Select any day to inspect phase predictions or add a daily record"
      action={
        signedIn ? (
          <button
            type="button"
            onClick={() => setShowLogModal(true)}
            className="btn-primary py-2 px-4 text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Add entry</span>
          </button>
        ) : (
          <Link href="/login" className="btn-primary py-2 px-4 text-xs sm:text-sm">
            <span>Sign in</span>
          </Link>
        )
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="card-dark p-3.5 sm:p-5">
            <p className="text-[11px] sm:text-xs text-[var(--ink-muted)] mb-1">Current day</p>
            <p className="text-xl sm:text-2xl font-medium font-mono tabular-nums text-[var(--ink-primary)]">
              {metrics ? metrics.cycleDay : '—'}
            </p>
          </div>
          <div className="card-dark p-3.5 sm:p-5">
            <p className="text-[11px] sm:text-xs text-[var(--ink-muted)] mb-1">Cycle length</p>
            <p className="text-xl sm:text-2xl font-medium font-mono tabular-nums text-[var(--ink-primary)]">
              {metrics ? `${metrics.cycleLength}d` : '—'}
            </p>
          </div>
          <div className="card-dark p-3.5 sm:p-5">
            <p className="text-[11px] sm:text-xs text-[var(--ink-muted)] mb-1">Next period</p>
            <p className="text-xl sm:text-2xl font-medium font-mono tabular-nums text-[var(--ink-primary)]">
              {metrics ? `${metrics.nextPeriod}d` : '—'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 card-dark">
            {currentDate && (
              <CycleCalendar
                currentDate={currentDate}
                cycleData={cycleData}
                onDateSelect={handleDateSelect}
              />
            )}
          </div>

          <div className="lg:col-span-5 card-dark p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-[color:var(--hairline)] flex items-center justify-between">
              <h2 className="text-sm font-medium text-[var(--ink-primary)]">Recent logs</h2>
              <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                {recentLogs.length} entries
              </span>
            </div>

            {!isLoading && recentLogs.length === 0 ? (
              <div className="px-5 py-10 text-center space-y-2">
                <p className="text-sm text-[var(--ink-primary)] font-medium">
                  {signedIn ? 'No entries logged yet' : 'Sign in to view your logs'}
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  {signedIn
                    ? 'Click any date on the calendar or use Add entry to save your first log.'
                    : 'Your cycle history is private to your account.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[color:var(--hairline)]">
                {recentLogs.slice(0, 12).map((log) => (
                  <div key={log._id} className="px-5 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[var(--bg-raised)] border border-[color:var(--hairline)] flex items-center justify-center shrink-0">
                        <span className="text-xs font-mono tabular-nums text-[var(--ink-primary)]">
                          {new Date(`${log.date.slice(0, 10)}T12:00:00Z`).getUTCDate()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--ink-primary)]">
                          {formatIsoDateShort(log.date)}
                        </p>
                        <p className="text-xs text-[var(--ink-muted)] truncate">
                          Flow: {capitalize(log.flowIntensity)} · Mood: {capitalize(log.mood)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-mono tabular-nums text-[var(--ink-secondary)]">
                        {log.symptoms.length > 0
                          ? `${log.symptoms.length} symptom${log.symptoms.length > 1 ? 's' : ''}`
                          : 'No symptoms'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteLog(log._id)}
                        aria-label={`Delete entry for ${formatIsoDateShort(log.date)}`}
                        className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showLogModal && selectedDate && (
        <DayLogModal
          date={selectedDate}
          onClose={() => setShowLogModal(false)}
          onComplete={handleLogComplete}
        />
      )}
    </AppShell>
  )
}
