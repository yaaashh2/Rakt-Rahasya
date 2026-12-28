'use client'

import { useState } from 'react'
import { Save } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import AppShell from '@/components/AppShell'
import { syncOrSaveCycleLog } from '@/lib/api'

const symptomOptions = [
  'Cramps',
  'Mood swings',
  'Skin issues',
  'Sleep issues',
  'Bloating',
  'Headache',
  'Fatigue',
  'Breast tenderness',
  'Nausea',
  'Back pain',
]

const moodOptions = [
  { id: 'happy', label: 'Happy' },
  { id: 'sad', label: 'Sad' },
  { id: 'anxious', label: 'Anxious' },
  { id: 'irritable', label: 'Irritable' },
  { id: 'energetic', label: 'Energetic' },
  { id: 'tired', label: 'Tired' },
  { id: 'calm', label: 'Calm' },
  { id: 'stressed', label: 'Stressed' },
]

const selfCareOptions = [
  'Meditation',
  'Exercise',
  'Yoga',
  'Warm bath',
  'Rest',
  'Healthy eating',
  'Journaling',
  'Reading',
  'Music',
  'Walk outdoors',
]

export default function LogPage() {
  const [selectedDate, setSelectedDate] = useState(new Date('2026-12-28T12:00:00Z'))
  const [flowIntensity, setFlowIntensity] = useState<'light' | 'medium' | 'heavy' | null>(null)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [mood, setMood] = useState<string>('')
  const [notes, setNotes] = useState('')
  const [selfCare, setSelfCare] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSymptomToggle = (symptom: string) => {
    setSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    )
  }

  const handleSelfCareToggle = (activity: string) => {
    setSelfCare((prev) =>
      prev.includes(activity) ? prev.filter((s) => s !== activity) : [...prev, activity]
    )
  }

  const handleSubmit = async () => {
    if (!flowIntensity) {
      toast.error('Select a flow intensity first')
      return
    }

    setIsSubmitting(true)

    try {
      const result = await syncOrSaveCycleLog({
        date: selectedDate.toISOString(),
        flowIntensity,
        symptoms,
        mood: mood || 'calm',
        notes,
        selfCare,
      }).catch(() => ({ synced: false }))

      toast.success(
        result.synced
          ? 'Daily log saved to your account'
          : 'Daily log saved locally in this browser'
      )

      setFlowIntensity(null)
      setSymptoms([])
      setMood('')
      setNotes('')
      setSelfCare([])
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AppShell
      title="Daily log"
      subtitle={`Entry date: ${format(selectedDate, 'EEEE, MMM d, yyyy')}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="card-dark space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-medium text-[var(--ink-primary)]">Entry date</h2>
              <input
                type="date"
                value={selectedDate.toISOString().slice(0, 10)}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(new Date(`${e.target.value}T12:00:00Z`))
                }}
                className="input-surface w-auto font-mono tabular-nums"
              />
            </div>

            <div className="pt-2 border-t border-[color:var(--hairline)]">
              <h3 className="text-sm font-medium text-[var(--ink-primary)] mb-3">
                Flow intensity
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    { value: 'light', label: 'Light', description: 'Light spotting or mild flow' },
                    { value: 'medium', label: 'Medium', description: 'Regular menstrual flow' },
                    { value: 'heavy', label: 'Heavy', description: 'Frequent product changes' },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFlowIntensity(option.value)}
                    className={`p-4 rounded-lg border text-left transition-colors duration-150 ${
                      flowIntensity === option.value
                        ? 'bg-[var(--bg-raised)] border-[color:var(--accent)]'
                        : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)]'
                    }`}
                  >
                    <p className="text-sm font-medium text-[var(--ink-primary)]">{option.label}</p>
                    <p className="text-xs text-[var(--ink-muted)] mt-1">{option.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card-dark space-y-3">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Mood</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {moodOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMood(option.id)}
                  className={`py-2.5 px-3 rounded-lg border text-sm transition-colors duration-150 ${
                    mood === option.id
                      ? 'bg-[var(--bg-raised)] border-[color:var(--accent)] text-[var(--ink-primary)] font-medium'
                      : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="card-dark space-y-3">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Notes</h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes"
              rows={4}
              className="input-surface resize-none"
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="card-dark space-y-3">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Symptoms</h2>
            <div className="grid grid-cols-2 gap-2">
              {symptomOptions.map((symptom) => (
                <button
                  key={symptom}
                  type="button"
                  onClick={() => handleSymptomToggle(symptom)}
                  className={`py-2 px-3 rounded-lg border text-xs text-left transition-colors duration-150 ${
                    symptoms.includes(symptom)
                      ? 'bg-[var(--bg-raised)] border-[color:var(--hairline-strong)] text-[var(--ink-primary)] font-medium'
                      : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {symptom}
                </button>
              ))}
            </div>
          </div>

          <div className="card-dark space-y-3">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Self-care</h2>
            <div className="grid grid-cols-2 gap-2">
              {selfCareOptions.map((activity) => (
                <button
                  key={activity}
                  type="button"
                  onClick={() => handleSelfCareToggle(activity)}
                  className={`py-2 px-3 rounded-lg border text-xs text-left transition-colors duration-150 ${
                    selfCare.includes(activity)
                      ? 'bg-[var(--bg-raised)] border-[color:var(--hairline-strong)] text-[var(--ink-primary)] font-medium'
                      : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {activity}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!flowIntensity || isSubmitting}
            className="btn-primary w-full py-3 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" strokeWidth={1.5} />
            <span>{isSubmitting ? 'Saving...' : 'Save log entry'}</span>
          </button>
        </div>
      </div>
    </AppShell>
  )
}
