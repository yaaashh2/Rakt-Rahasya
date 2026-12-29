'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Calendar, CheckCircle2, HeartPulse, Lightbulb, LogIn, TrendingUp } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import AppShell from '@/components/AppShell'
import { InsightsResponse, fetchInsights, hasAuthToken } from '@/lib/api'
import { formatIsoDateMedium } from '@/lib/cycle'

export default function InsightsPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'patterns' | 'predictions'>('overview')
  const [signedIn, setSignedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData] = useState<InsightsResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!hasAuthToken()) {
      setSignedIn(false)
      setIsLoading(false)
      return
    }
    setSignedIn(true)
    fetchInsights()
      .then((res) => {
        setData(res)
        setError(null)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load cycle insights right now.')
      })
      .finally(() => setIsLoading(false))
  }, [])

  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: TrendingUp },
    { id: 'patterns' as const, label: 'Patterns', icon: Calendar },
    { id: 'predictions' as const, label: 'Predictions', icon: HeartPulse },
  ]

  const predictions = data?.metrics
    ? [
        {
          title: 'Next expected period',
          date: formatIsoDateMedium(data.metrics.nextPeriodDate),
          offset: `In ${data.metrics.nextPeriod} days`,
          confidence: data.confidence,
        },
        {
          title: 'Predicted ovulation day',
          date: formatIsoDateMedium(data.metrics.ovulationDate),
          offset: `~Day ${data.metrics.ovulationDay}`,
          confidence: data.confidence,
        },
        {
          title: 'Estimated fertile window',
          date: `${formatIsoDateMedium(data.metrics.fertileStartDate)} – ${formatIsoDateMedium(data.metrics.fertileEndDate)}`,
          offset: `${data.metrics.cycleLength}-day baseline`,
          confidence: data.confidence,
        },
      ]
    : []

  return (
    <AppShell
      title="Cycle insights"
      subtitle="Pattern summaries and forecasts calculated from your own logged entries"
    >
      <div className="space-y-6">
        <div className="flex items-center gap-1 overflow-x-auto max-w-full w-full sm:w-fit bg-[var(--bg-raised)] border border-[color:var(--hairline)] p-1 rounded-lg">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 sm:flex-initial justify-center px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? 'bg-[var(--bg-card)] text-[var(--ink-primary)] border border-[color:var(--hairline-strong)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {!isLoading && !signedIn ? (
        <div className="card-dark p-8 text-center space-y-4 max-w-lg mx-auto">
          <h2 className="text-base font-medium text-[var(--ink-primary)]">
            Sign in to view your insights
          </h2>
          <p className="text-xs leading-5 text-[var(--ink-secondary)]">
            Charts, symptom patterns, and period forecasts are calculated privately from your own account logs — never from placeholder data.
          </p>
          <div className="flex items-center justify-center gap-3 pt-1">
            <Link href="/login" className="btn-secondary">
              <LogIn className="w-4 h-4" strokeWidth={1.5} />
              <span>Sign in</span>
            </Link>
            <Link href="/register" className="btn-primary">
              Create account
            </Link>
          </div>
        </div>
      ) : error ? (
        <div className="card-dark border-[color:var(--accent)] text-sm text-[var(--ink-secondary)]">
          {error}
        </div>
      ) : isLoading ? (
        <div className="card-dark p-8 text-center text-sm text-[var(--ink-muted)]">
          Loading your cycle insights...
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 card-dark space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-medium text-[var(--ink-primary)]">
                      Flow, mood, and symptom curve
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      Up to your last 14 logged entries
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[var(--ink-secondary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-0.5" style={{ backgroundColor: 'var(--accent)' }} />
                      Flow
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-0.5 bg-[#a1a1a6]" />
                      Mood
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-0.5 bg-[#6c6c72]" />
                      Symptoms
                    </span>
                  </div>
                </div>

                {!data || data.cycleSeries.length === 0 ? (
                  <div className="h-[260px] flex flex-col items-center justify-center text-center gap-3 border border-dashed border-[color:var(--hairline-strong)] rounded-xl p-6">
                    <p className="text-sm font-medium text-[var(--ink-primary)]">
                      No daily logs recorded yet
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] max-w-sm">
                      Add your first cycle entries to generate personalized trend charts.
                    </p>
                    <Link href="/log" className="btn-primary py-2 px-4 text-xs">
                      Log your first day
                    </Link>
                  </div>
                ) : (
                  <div className="h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.cycleSeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(237,237,237,0.08)" />
                        <XAxis
                          dataKey="day"
                          stroke="#85858b"
                          tick={{ fill: '#85858b', fontSize: 12 }}
                          axisLine={{ stroke: 'rgba(237,237,237,0.12)' }}
                          tickLine={false}
                        />
                        <YAxis
                          stroke="#85858b"
                          tick={{ fill: '#85858b', fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#19191b',
                            border: '1px solid rgba(237,237,237,0.16)',
                            borderRadius: '8px',
                            color: '#ededed',
                            fontSize: '12px',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="flow"
                          stroke="#e5484d"
                          strokeWidth={2.25}
                          dot={{ r: 3.5, fill: '#e5484d' }}
                          activeDot={{ r: 5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="mood"
                          stroke="#a1a1a6"
                          strokeWidth={1.75}
                          dot={{ r: 2.5, fill: '#a1a1a6' }}
                        />
                        <Line
                          type="monotone"
                          dataKey="symptoms"
                          stroke="#6c6c72"
                          strokeWidth={1.5}
                          strokeDasharray="4 3"
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 card-dark p-0 overflow-hidden">
                <div className="px-5 py-4 border-b border-[color:var(--hairline)]">
                  <h2 className="text-sm font-medium text-[var(--ink-primary)]">Key observations</h2>
                </div>

                <div className="divide-y divide-[color:var(--hairline)]">
                  {(data?.observations || []).length === 0 ? (
                    <div className="px-5 py-6 text-xs text-[var(--ink-muted)]">
                      Observations will appear as you record entries.
                    </div>
                  ) : (
                    data?.observations.map((insight) => (
                      <div key={insight.title} className="px-5 py-4 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-medium text-[var(--ink-primary)]">{insight.title}</h3>
                          <span className="text-[11px] font-mono text-[var(--ink-muted)]">
                            {insight.tag}
                          </span>
                        </div>
                        <p className="text-xs leading-5 text-[var(--ink-secondary)]">
                          {insight.description}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'patterns' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 card-dark space-y-4">
                <div>
                  <h2 className="text-base font-medium text-[var(--ink-primary)]">Mood frequency</h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Count of logged entries per mood state
                  </p>
                </div>

                {!data || data.moodFrequency.length === 0 ? (
                  <p className="text-xs text-[var(--ink-muted)] py-10 text-center">
                    No mood check-ins logged yet.
                  </p>
                ) : (
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.moodFrequency} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(237,237,237,0.08)" />
                        <XAxis
                          dataKey="mood"
                          stroke="#85858b"
                          tick={{ fill: '#85858b', fontSize: 12 }}
                          axisLine={{ stroke: 'rgba(237,237,237,0.12)' }}
                          tickLine={false}
                        />
                        <YAxis
                          stroke="#85858b"
                          tick={{ fill: '#85858b', fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#19191b',
                            border: '1px solid rgba(237,237,237,0.16)',
                            borderRadius: '8px',
                            color: '#ededed',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="count" fill="#e5484d" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 card-dark space-y-4">
                <h2 className="text-base font-medium text-[var(--ink-primary)]">Symptom share</h2>
                {!data || data.symptomBreakdown.length === 0 ? (
                  <p className="text-xs text-[var(--ink-muted)]">No symptoms logged yet.</p>
                ) : (
                  <div className="space-y-4">
                    {data.symptomBreakdown.map((item) => (
                      <div key={item.symptom} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[var(--ink-primary)] font-medium">{item.symptom}</span>
                          <span className="font-mono tabular-nums text-[var(--ink-secondary)]">
                            {item.frequency}% ({item.count})
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[var(--bg-raised)] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${item.frequency}%`,
                              backgroundColor: 'var(--accent)',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'predictions' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3">
                {predictions.map((prediction) => (
                  <div
                    key={prediction.title}
                    className="card-dark p-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-medium text-[var(--ink-primary)]">
                          {prediction.title}
                        </h3>
                        <span className="text-xs font-mono text-[var(--ink-muted)]">
                          {prediction.offset}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--ink-secondary)] mt-1">{prediction.date}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-[var(--bg-raised)] rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${prediction.confidence}%`,
                            backgroundColor: 'var(--accent)',
                          }}
                        />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[var(--ink-secondary)]">
                        {prediction.confidence > 0 ? `${prediction.confidence}%` : 'Baseline'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-5 card-dark space-y-4">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                  <h2 className="text-base font-medium text-[var(--ink-primary)]">
                    General care reminders
                  </h2>
                </div>

                <div className="space-y-3">
                  {[
                    'Estimates are based on your saved cycle baseline and improve as you log more days.',
                    'Drink water consistently across period days to ease bloating.',
                    'Consult a qualified healthcare professional if pain disrupts daily activities or cycles shift suddenly.',
                    'Predictions are informational estimates, not medical advice or contraception.',
                  ].map((tip) => (
                    <div
                      key={tip}
                      className="p-3 rounded-lg bg-[var(--bg-deep)] border border-[color:var(--hairline)] flex items-start gap-2.5"
                    >
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 mt-0.5 text-[var(--ink-muted)]"
                        strokeWidth={1.5}
                      />
                      <p className="text-xs leading-5 text-[var(--ink-secondary)]">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
      </div>
    </AppShell>
  )
}
