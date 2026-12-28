'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Calendar, ChevronRight, Droplets, HeartPulse, Shield, Smile, Users } from 'lucide-react'
import Link from 'next/link'
import Logo from '@/components/Logo'

const onboardingSteps = [
  {
    id: 1,
    title: 'Welcome to Rakt Rahasya',
    subtitle: 'Private menstrual cycle tracking and clear health education',
    content: (
      <div className="space-y-4 max-w-md mx-auto">
        <div className="bg-[var(--bg-raised)] border border-[color:var(--hairline)] rounded-xl p-6 text-left">
          <p className="text-sm leading-6 text-[var(--ink-secondary)]">
            Track your periods, physical symptoms, and mood shifts at your own pace. All tracking tools work right away in your browser or with an optional synced account.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: 2,
    title: 'Track daily patterns',
    subtitle: 'Flow intensity, symptoms, and calendar estimates in one view',
    content: (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto">
        {[
          { icon: Droplets, label: 'Flow tracking' },
          { icon: Smile, label: 'Mood check-ins' },
          { icon: Calendar, label: 'Cycle calendar' },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="card-dark p-4 text-center">
              <Icon
                className="w-5 h-5 mx-auto mb-2 text-[var(--ink-secondary)]"
                strokeWidth={1.5}
              />
              <p className="text-sm font-medium text-[var(--ink-primary)]">{item.label}</p>
            </div>
          )
        })}
      </div>
    ),
  },
  {
    id: 3,
    title: 'Trusted health education',
    subtitle: 'Accessible guides and verified emergency helplines',
    content: (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
        {[
          { icon: BookOpen, label: 'Education hub' },
          { icon: Shield, label: 'Privacy controls' },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className="card-dark p-4 flex items-center justify-center gap-2.5"
            >
              <Icon className="w-5 h-5 text-[var(--ink-secondary)]" strokeWidth={1.5} />
              <span className="text-sm font-medium text-[var(--ink-primary)]">{item.label}</span>
            </div>
          )
        })}
      </div>
    ),
  },
  {
    id: 4,
    title: 'Moderated community support',
    subtitle: 'Join Truth Circle discussions with optional anonymity',
    content: (
      <div className="card-dark p-6 max-w-md mx-auto text-center">
        <Users className="w-6 h-6 text-[var(--ink-secondary)] mx-auto mb-3" strokeWidth={1.5} />
        <h3 className="text-base font-medium text-[var(--ink-primary)] mb-1.5">Truth Circle</h3>
        <p className="text-sm leading-6 text-[var(--ink-secondary)]">
          Read practical tips, ask questions comfortably, and share experiences inside a supportive, privacy-aware space.
        </p>
      </div>
    ),
  },
]

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  const nextStep = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      setIsComplete(true)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  if (isComplete) {
    return (
      <div className="min-h-screen bg-[var(--bg-page)] flex items-center justify-center p-4">
        <div className="card-dark max-w-md w-full p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-[var(--bg-raised)] border border-[color:var(--hairline-strong)] mx-auto mb-5 flex items-center justify-center">
            <HeartPulse className="w-5 h-5" strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
          </div>

          <h1 className="text-2xl font-medium tracking-tight text-[var(--ink-primary)] mb-2">
            Setup complete
          </h1>

          <p className="text-sm text-[var(--ink-secondary)] mb-6">
            Create an account to save cycle history to your backend or jump directly into your local dashboard.
          </p>

          <div className="space-y-3">
            <Link href="/register" className="btn-primary w-full">
              Create account
            </Link>
            <Link href="/dashboard" className="btn-secondary w-full">
              Continue to dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const currentStepData = onboardingSteps[currentStep]

  return (
    <div className="min-h-screen bg-[var(--bg-page)] flex flex-col justify-between max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between">
        <Link href="/">
          <Logo size="sm" />
        </Link>
        <Link
          href="/dashboard"
          className="text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
        >
          Skip intro
        </Link>
      </div>

      <div className="my-10 space-y-8">
        <div>
          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[var(--ink-muted)] mb-2">
            <span>
              Step {currentStep + 1} of {onboardingSteps.length}
            </span>
            <span>{Math.round(((currentStep + 1) / onboardingSteps.length) * 100)}%</span>
          </div>
          <div className="w-full bg-[var(--bg-raised)] rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full rounded-full transition-transform duration-300"
              style={{
                width: `${((currentStep + 1) / onboardingSteps.length) * 100}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="text-center space-y-6"
          >
            <div>
              <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-[var(--ink-primary)] mb-2">
                {currentStepData.title}
              </h1>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
                {currentStepData.subtitle}
              </p>
            </div>

            {currentStepData.content}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-[color:var(--hairline)]">
        <button
          onClick={prevStep}
          disabled={currentStep === 0}
          className="px-4 py-2 rounded-lg text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Back
        </button>

        <button onClick={nextStep} className="btn-primary">
          <span>{currentStep === onboardingSteps.length - 1 ? 'Finish' : 'Next'}</span>
          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  )
}
