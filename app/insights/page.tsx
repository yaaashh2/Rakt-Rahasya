'use client'

import { useState } from 'react'
import { Calendar, CheckCircle2, HeartPulse, Lightbulb, TrendingUp } from 'lucide-react'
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

const cycleData = [
  { day: 'Day 1', flow: 3, mood: 2, symptoms: 1 },
  { day: 'Day 2', flow: 3, mood: 3, symptoms: 2 },
  { day: 'Day 3', flow: 2, mood: 4, symptoms: 1 },
  { day: 'Day 4', flow: 2, mood: 4, symptoms: 0 },
  { day: 'Day 5', flow: 1, mood: 5, symptoms: 0 },
  { day: 'Day 6', flow: 0, mood: 4, symptoms: 0 },
  { day: 'Day 7', flow: 0, mood: 3, symptoms: 0 },
]

const moodData = [
  { mood: 'Happy', count: 12 },
  { mood: 'Calm', count: 8 },
  { mood: 'Energetic', count: 6 },
  { mood: 'Tired', count: 4 },
  { mood: 'Anxious', count: 2 },
]

const insights = [
  {
    title: 'Cycle regularity',
    description: 'Cycles stayed consistent at 28 days across the last 3 recorded periods',
    tag: 'Regular',
  },
  {
    title: 'Cramp pattern',
    description: 'Mild cramps typically appear on cycle days 1 and 2 during peak flow',
    tag: 'Observed',
  },
  {
    title: 'Follicular mood lift',
    description: 'Mood scores rise steadily between days 3 and 6',
    tag: 'Trend',
  },
  {
    title: 'Sleep hygiene',
    description: 'Resting earlier during the luteal phase correlates with fewer fatigue logs',
    tag: 'Tip',
  },
]

const predictions = [
  { title: 'Next period', date: 'January 28', confidence: 85, offset: 'In 23 days' },
  { title: 'Ovulation window', date: 'January 14–16', confidence: 78, offset: 'In 9 days' },
  { title: 'Fertile window', date: 'January 12–18', confidence: 82, offset: 'In 7 days' },
]

const commonSymptoms = [
  { symptom: 'Cramps', frequency: 85, severity: 'Mild' },
  { symptom: 'Mood swings', frequency: 70, severity: 'Moderate' },
  { symptom: 'Fatigue', frequency: 60, severity: 'Mild' },
  { symptom: 'Bloating', frequency: 45, severity: 'Mild' },
]

export default function InsightsPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'patterns' | 'predictions'>('overview')

  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: TrendingUp },
    { id: 'patterns' as const, label: 'Patterns', icon: Calendar },
    { id: 'predictions' as const, label: 'Predictions', icon: HeartPulse },
  ]

  return (
    <AppShell
      title="Cycle insights"
      subtitle="Pattern summaries and forecasts derived from logged cycles"
      action={
        <div className="flex items-center gap-1 bg-[var(--bg-raised)] border border-[color:var(--hairline)] p-1 rounded-lg">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150 ${
                  active
                    ? 'bg-[var(--bg-card)] text-[var(--ink-primary)] border border-[color:var(--hairline-strong)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      }
    >
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary Wide Chart (2/3+ width) */}
          <div className="lg:col-span-8 card-dark space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-medium text-[var(--ink-primary)]">
                  Flow, mood, and symptom curve
                </h2>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  First 7 days of current cycle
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

            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cycleData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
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
          </div>

          {/* Narrow Key Insights Column */}
          <div className="lg:col-span-4 card-dark p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-[color:var(--hairline)]">
              <h2 className="text-sm font-medium text-[var(--ink-primary)]">Key observations</h2>
            </div>

            <div className="divide-y divide-[color:var(--hairline)]">
              {insights.map((insight) => (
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
              ))}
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
                Days logged per emotional state over recent cycles
              </p>
            </div>

            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={moodData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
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
          </div>

          <div className="lg:col-span-4 card-dark space-y-4">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Symptom share</h2>
            <div className="space-y-4">
              {commonSymptoms.map((item) => (
                <div key={item.symptom} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--ink-primary)] font-medium">{item.symptom}</span>
                    <span className="font-mono tabular-nums text-[var(--ink-secondary)]">
                      {item.frequency}% · {item.severity}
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
                    {prediction.confidence}%
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 card-dark space-y-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
              <h2 className="text-base font-medium text-[var(--ink-primary)]">
                Care recommendations
              </h2>
            </div>

            <div className="space-y-3">
              {[
                'Drink water consistently across period days to ease bloating',
                'Schedule light mobility or walking when mild cramps appear',
                'Keep consistent sleep timing during luteal days',
                'Record mood shifts daily for tighter fertility-window forecasts',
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
    </AppShell>
  )
}
