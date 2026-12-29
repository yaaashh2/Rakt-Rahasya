'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Calendar, Lock, Users } from 'lucide-react'
import Logo from '@/components/Logo'

const cyclePhases = [
  {
    id: 'menstrual',
    label: 'Menstrual',
    range: 'Days 1–5',
    startDay: 1,
    endDay: 5,
    color: '#e5484d',
    summary: 'Uterine lining sheds at the start of a new cycle',
    focus: 'Flow intensity & comfort care',
    track: 'Pads/cup changes, cramps, rest',
  },
  {
    id: 'follicular',
    label: 'Follicular',
    range: 'Days 6–12',
    startDay: 6,
    endDay: 12,
    color: '#a1a1a6',
    summary: 'Post-period recovery as estrogen begins to rise',
    focus: 'Energy & sleep baseline',
    track: 'Mood shifts, activity, spotting',
  },
  {
    id: 'ovulation',
    label: 'Ovulation',
    range: 'Days 13–15',
    startDay: 13,
    endDay: 15,
    color: '#d99b43',
    summary: 'Estimated mid-cycle fertile window',
    focus: 'Fertile window awareness',
    track: 'Energy peaks, mild pelvic notes',
  },
  {
    id: 'luteal',
    label: 'Luteal',
    range: 'Days 16–28',
    startDay: 16,
    endDay: 28,
    color: '#4cc38a',
    summary: 'Pre-period phase leading toward the next cycle',
    focus: 'PMS & symptom patterns',
    track: 'Bloating, cravings, fatigue',
  },
] as const

const capabilities = [
  {
    icon: Calendar,
    title: 'Cycle & period calendar',
    description:
      'Log flow intensity, physical symptoms, and daily moods on an interactive monthly grid with fertile-window estimates.',
  },
  {
    icon: Lock,
    title: 'Private by design',
    description:
      'Every member gets an isolated account with encrypted JWT authentication, password hashing, and true server-side anonymous community posting.',
  },
  {
    icon: Users,
    title: 'Truth Circle forum',
    description:
      'Ask questions, compare experiences, and read practical guidance inside a moderated community with optional anonymity.',
  },
  {
    icon: BookOpen,
    title: 'Health guides & helplines',
    description:
      'Review plain-language articles on menstrual hygiene and access verified global health guides and emergency support references.',
  },
]

export default function HomePage() {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>('menstrual')
  const activePhase =
    cyclePhases.find((p) => p.id === selectedPhaseId) || cyclePhases[0]

  const totalDays = 28

  return (
    <div className="min-h-screen bg-[var(--bg-landing)] text-[var(--ink-primary)]">
      {/* Top Bar */}
      <header className="border-b border-[color:var(--hairline)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex">
            <Logo size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[var(--ink-secondary)]">
            <a href="#features" className="hover:text-[var(--ink-primary)] transition-colors">
              Features
            </a>
            <Link href="/education" className="hover:text-[var(--ink-primary)] transition-colors">
              Education
            </Link>
            <Link href="/resources" className="hover:text-[var(--ink-primary)] transition-colors">
              Resources
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/login"
              className="text-xs sm:text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] px-2 py-1.5 transition-colors whitespace-nowrap"
            >
              Sign in
            </Link>
            <Link href="/register" className="btn-secondary py-2 px-3 sm:px-4 text-xs sm:text-sm whitespace-nowrap">
              Create account
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[64px] leading-[1.06] sm:leading-[1.03] tracking-[-0.03em] font-normal text-[var(--ink-primary)]">
              Track your cycle without the noise
            </h1>

            <p className="text-base sm:text-lg leading-7 text-[var(--ink-secondary)] max-w-xl">
              Record daily flow, symptoms, and mood changes in seconds, see clear period and ovulation estimates, and read trusted menstrual health guides in private.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/onboarding" className="btn-primary px-6 py-3">
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <Link href="/dashboard" className="btn-secondary px-6 py-3">
                Open App
              </Link>
            </div>
          </motion.div>

          {/* Right Product Reference: Educational 28-Day Phase Diagram */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="bg-[var(--bg-landing-card)] border border-[color:var(--hairline-strong)] rounded-2xl p-4 sm:p-8 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[color:var(--hairline)]">
                <div>
                  <p className="text-sm font-medium text-[var(--ink-primary)]">
                    Cycle phase guide
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Typical 28-day reference · Sign in to track your own dates
                  </p>
                </div>

                <div className="flex items-center gap-1 overflow-x-auto max-w-full bg-[var(--bg-landing-raised)] p-1 rounded-lg border border-[color:var(--hairline)]">
                  {cyclePhases.map((phase) => (
                    <button
                      key={phase.id}
                      type="button"
                      onClick={() => setSelectedPhaseId(phase.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                        selectedPhaseId === phase.id
                          ? 'bg-[var(--bg-landing-card)] text-[var(--ink-primary)] border border-[color:var(--hairline-strong)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] border border-transparent'
                      }`}
                    >
                      {phase.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Phase Range Dial SVG */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center py-7">
                <div className="sm:col-span-6 flex items-center justify-center">
                  <div className="relative w-48 h-48 flex items-center justify-center">
                    <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
                      {Array.from({ length: totalDays }).map((_, idx) => {
                        const dayNum = idx + 1
                        const angle = (idx / totalDays) * 360 - 90
                        const rad = (angle * Math.PI) / 180
                        const inSelected =
                          dayNum >= activePhase.startDay && dayNum <= activePhase.endDay
                        const rInner = 70
                        const rOuter = inSelected ? 87 : 81
                        const x1 = 100 + rInner * Math.cos(rad)
                        const y1 = 100 + rInner * Math.sin(rad)
                        const x2 = 100 + rOuter * Math.cos(rad)
                        const y2 = 100 + rOuter * Math.sin(rad)

                        let stroke = 'rgba(237, 237, 237, 0.14)'
                        if (inSelected) {
                          stroke = activePhase.color
                        }

                        return (
                          <line
                            key={dayNum}
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={stroke}
                            strokeWidth={inSelected ? 3.5 : 2}
                            strokeLinecap="round"
                          />
                        )
                      })}
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                      <span className="text-xs font-mono text-[var(--ink-muted)]">
                        {activePhase.label}
                      </span>
                      <span className="text-2xl font-medium tabular-nums text-[var(--ink-primary)] mt-1">
                        {activePhase.range}
                      </span>
                      <span className="text-[11px] text-[var(--ink-secondary)] mt-1">
                        Reference range
                      </span>
                    </div>
                  </div>
                </div>

                {/* Factual Phase Reference Rows */}
                <div className="sm:col-span-6 space-y-3">
                  <div className="bg-[var(--bg-landing-raised)] border border-[color:var(--hairline)] rounded-xl p-4">
                    <p className="text-[11px] font-mono text-[var(--ink-muted)] mb-1">Overview</p>
                    <p className="text-xs leading-5 text-[var(--ink-primary)]">
                      {activePhase.summary}
                    </p>
                  </div>
                  <div className="bg-[var(--bg-landing-raised)] border border-[color:var(--hairline)] rounded-xl p-4">
                    <p className="text-[11px] font-mono text-[var(--ink-muted)] mb-1">Focus</p>
                    <p className="text-xs leading-5 text-[var(--ink-primary)]">
                      {activePhase.focus}
                    </p>
                  </div>
                  <div className="bg-[var(--bg-landing-raised)] border border-[color:var(--hairline)] rounded-xl p-4">
                    <p className="text-[11px] font-mono text-[var(--ink-muted)] mb-1">What to log</p>
                    <p className="text-xs leading-5 text-[var(--ink-primary)]">
                      {activePhase.track}
                    </p>
                  </div>
                </div>
              </div>

              {/* 28-segment Phase Sequence Bar */}
              <div className="pt-4 border-t border-[color:var(--hairline)]">
                <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] mb-2">
                  <span>Typical 28-day phase span</span>
                  <span className="font-mono tabular-nums">{activePhase.range}</span>
                </div>
                <div
                  className="grid gap-1"
                  style={{ gridTemplateColumns: 'repeat(28, minmax(0, 1fr))' }}
                >
                  {Array.from({ length: totalDays }).map((_, idx) => {
                    const dayNum = idx + 1
                    const inSelected =
                      dayNum >= activePhase.startDay && dayNum <= activePhase.endDay
                    return (
                      <div
                        key={dayNum}
                        className="h-1.5 rounded-sm transition-colors duration-150"
                        style={{
                          backgroundColor: inSelected
                            ? activePhase.color
                            : 'var(--bg-landing-raised)',
                        }}
                      />
                    )
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section id="features" className="border-t border-[color:var(--hairline)] py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[var(--ink-primary)]">
                Everything needed for steady cycle awareness
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)] mt-2 max-w-2xl">
                Each tool lives in a quiet workspace designed around clear records, privacy, and everyday health guidance.
              </p>
            </div>
            <Link
              href="/calendar"
              className="text-sm font-medium text-[var(--ink-primary)] hover:opacity-80 inline-flex items-center gap-1.5 shrink-0"
            >
              <span>Inspect Cycle Calendar</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {capabilities.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="bg-[var(--bg-landing-card)] border border-[color:var(--hairline)] rounded-xl p-6 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-[var(--bg-landing-raised)] border border-[color:var(--hairline)] flex items-center justify-center shrink-0">
                    <Icon className="w-[18px] h-[18px] text-[var(--ink-secondary)]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="text-base font-medium text-[var(--ink-primary)] mb-1.5">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                      {feature.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[color:var(--hairline)] py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Logo size="sm" />
            <span className="text-xs text-[var(--ink-muted)]">
              Built by{' '}
              <a
                href="https://github.com/yaaashh2"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] underline underline-offset-4 transition-colors"
              >
                Yash Chauhan
              </a>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--ink-secondary)]">
            <Link href="/settings" className="hover:text-[var(--ink-primary)] transition-colors">
              Privacy Settings
            </Link>
            <Link href="/education" className="hover:text-[var(--ink-primary)] transition-colors">
              Education Hub
            </Link>
            <Link href="/resources" className="hover:text-[var(--ink-primary)] transition-colors">
              Support &amp; Helplines
            </Link>
            <Link href="/login" className="hover:text-[var(--ink-primary)] transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
