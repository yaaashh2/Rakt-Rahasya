'use client'

import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import AppShell from '@/components/AppShell'
import CycleCalendar from '@/components/CycleCalendar'
import DayLogModal from '@/components/DayLogModal'
import { fetchCycleLogs, getStoredLogs, hasAuthToken } from '@/lib/api'

interface RecentLogItem {
  date: string
  flow: string
  mood: string
  symptoms: string[]
}

const defaultRecentLogs: RecentLogItem[] = [
  { date: '2026-12-26', flow: 'Medium', mood: 'Happy', symptoms: ['Cramps'] },
  { date: '2026-12-25', flow: 'Light', mood: 'Calm', symptoms: [] },
  { date: '2026-12-24', flow: 'Heavy', mood: 'Tired', symptoms: ['Cramps', 'Fatigue'] },
]

function capitalize(value: string) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : 'Neutral'
}

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState(new Date('2026-12-28T12:00:00Z'))
  const [showLogModal, setShowLogModal] = useState(false)
  const [currentDate] = useState(new Date('2026-12-28T12:00:00Z'))
  const [recentLogs, setRecentLogs] = useState<RecentLogItem[]>(defaultRecentLogs)

  const cycleData = {
    currentDay: 5,
    cycleLength: 28,
    periodLength: 5,
    nextPeriod: 23,
    phase: 'follicular' as const,
  }

  useEffect(() => {
    const local = getStoredLogs()
    if (local.length > 0) {
      setRecentLogs(
        local.map((entry) => ({
          date: entry.date.slice(0, 10),
          flow: capitalize(entry.flowIntensity),
          mood: capitalize(entry.mood),
          symptoms: entry.symptoms,
        }))
      )
    }

    if (!hasAuthToken()) return

    fetchCycleLogs()
      .then((logs) => {
        if (logs.length > 0) {
          setRecentLogs(
            logs.slice(0, 6).map((entry) => ({
              date: entry.date.slice(0, 10),
              flow: capitalize(entry.flowIntensity),
              mood: capitalize(entry.mood),
              symptoms: entry.symptoms,
            }))
          )
        }
      })
      .catch(() => {
        // Keep local logs cleanly on offline backend
      })
  }, [])

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date)
    setShowLogModal(true)
  }

  const handleLogComplete = (logData: {
    date: Date
    flowIntensity: 'light' | 'medium' | 'heavy' | null
    symptoms: string[]
    mood: string
  }) => {
    if (logData.flowIntensity) {
      const nextItem: RecentLogItem = {
        date: logData.date.toISOString().slice(0, 10),
        flow: capitalize(logData.flowIntensity),
        mood: capitalize(logData.mood || 'calm'),
        symptoms: logData.symptoms,
      }
      setRecentLogs((prev) => [nextItem, ...prev.filter((i) => i.date !== nextItem.date)])
    }
    setShowLogModal(false)
  }

  return (
    <AppShell
      title="Cycle calendar"
      subtitle="Select any day to inspect phase predictions or add a daily record"
      action={
        <button
          type="button"
          onClick={() => setShowLogModal(true)}
          className="btn-primary py-2 px-4 text-xs sm:text-sm"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>Add entry</span>
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="card-dark p-5">
            <p className="text-xs text-[var(--ink-muted)] mb-1.5">Current day</p>
            <p className="text-2xl font-medium font-mono tabular-nums text-[var(--ink-primary)]">
              {cycleData.currentDay}
            </p>
          </div>
          <div className="card-dark p-5">
            <p className="text-xs text-[var(--ink-muted)] mb-1.5">Cycle length</p>
            <p className="text-2xl font-medium font-mono tabular-nums text-[var(--ink-primary)]">
              {cycleData.cycleLength} days
            </p>
          </div>
          <div className="card-dark p-5">
            <p className="text-xs text-[var(--ink-muted)] mb-1.5">Days to period</p>
            <p className="text-2xl font-medium font-mono tabular-nums text-[var(--ink-primary)]">
              {cycleData.nextPeriod}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 card-dark">
            <CycleCalendar
              currentDate={currentDate}
              cycleData={cycleData}
              onDateSelect={handleDateSelect}
            />
          </div>

          <div className="lg:col-span-5 card-dark p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-[color:var(--hairline)] flex items-center justify-between">
              <h2 className="text-sm font-medium text-[var(--ink-primary)]">Recent logs</h2>
              <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                {recentLogs.length} entries
              </span>
            </div>

            <div className="divide-y divide-[color:var(--hairline)]">
              {recentLogs.map((log) => (
                <div key={log.date} className="px-5 py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[var(--bg-raised)] border border-[color:var(--hairline)] flex items-center justify-center shrink-0">
                      <span className="text-xs font-mono tabular-nums text-[var(--ink-primary)]">
                        {new Date(`${log.date}T12:00:00Z`).getUTCDate()}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--ink-primary)]">
                        {new Date(`${log.date}T12:00:00Z`).toLocaleDateString('en-US', {
                          timeZone: 'UTC',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] truncate">
                        Flow: {log.flow} · Mood: {log.mood}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono tabular-nums text-[var(--ink-secondary)]">
                      {log.symptoms.length > 0
                        ? `${log.symptoms.length} symptom${log.symptoms.length > 1 ? 's' : ''}`
                        : 'No symptoms'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showLogModal && (
        <DayLogModal
          date={selectedDate}
          onClose={() => setShowLogModal(false)}
          onComplete={handleLogComplete}
        />
      )}
    </AppShell>
  )
}
