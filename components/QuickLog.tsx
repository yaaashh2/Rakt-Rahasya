'use client'

import { useState } from 'react'
import { Activity, Droplets, StickyNote } from 'lucide-react'
import toast from 'react-hot-toast'
import { hasAuthToken, saveCycleLog } from '@/lib/api'
import { todayLocalDateString } from '@/lib/cycle'

interface QuickLogProps {
  onLogComplete?: (data: {
    flowIntensity: 'light' | 'medium' | 'heavy'
    symptoms: string[]
    notes: string
    date: Date
  }) => void
}

const symptomOptions = [
  'Cramps',
  'Mood swings',
  'Skin issues',
  'Sleep issues',
  'Bloating',
  'Headache',
  'Fatigue',
  'Breast tenderness',
]

export default function QuickLog({ onLogComplete }: QuickLogProps) {
  const [flowIntensity, setFlowIntensity] = useState<'light' | 'medium' | 'heavy' | null>(null)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSymptomToggle = (symptom: string) => {
    setSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    )
  }

  const handleSubmit = async () => {
    if (!flowIntensity) return
    if (!hasAuthToken()) {
      toast.error('Please sign in to save your daily log')
      return
    }
    setIsSubmitting(true)

    try {
      const now = new Date()
      await saveCycleLog({
        date: `${todayLocalDateString(now)}T12:00:00Z`,
        flowIntensity,
        symptoms,
        mood: 'calm',
        notes,
        selfCare: [],
      })

      toast.success('Daily log saved to your account')
      onLogComplete?.({
        flowIntensity,
        symptoms,
        notes,
        date: now,
      })

      setFlowIntensity(null)
      setSymptoms([])
      setNotes('')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save daily log')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="card-dark space-y-5">
      <h2 className="text-base font-medium text-[var(--ink-primary)]">Quick log</h2>

      <div>
        <div className="flex items-center gap-2 mb-2.5 text-xs font-medium text-[var(--ink-secondary)]">
          <Droplets className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
          <span>Flow intensity</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(['light', 'medium', 'heavy'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setFlowIntensity(level)}
              className={`py-2 px-3 rounded-lg border text-sm capitalize transition-colors duration-150 ${
                flowIntensity === level
                  ? 'bg-[var(--bg-raised)] border-[color:var(--accent)] text-[var(--ink-primary)] font-medium'
                  : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] text-[var(--ink-secondary)] hover:border-[color:var(--hairline-strong)]'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2.5 text-xs font-medium text-[var(--ink-secondary)]">
          <Activity className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
          <span>Symptoms</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {symptomOptions.map((symptom) => {
            const active = symptoms.includes(symptom)
            return (
              <button
                key={symptom}
                type="button"
                onClick={() => handleSymptomToggle(symptom)}
                className={`py-2 px-3 rounded-lg border text-xs text-left transition-colors duration-150 ${
                  active
                    ? 'bg-[var(--bg-raised)] border-[color:var(--hairline-strong)] text-[var(--ink-primary)] font-medium'
                    : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {symptom}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2 text-xs font-medium text-[var(--ink-secondary)]">
          <StickyNote className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
          <span>Notes</span>
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes"
          rows={2}
          className="input-surface resize-none"
        />
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!flowIntensity || isSubmitting}
        className="btn-primary w-full disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Saving...' : 'Save daily log'}
      </button>
    </div>
  )
}
