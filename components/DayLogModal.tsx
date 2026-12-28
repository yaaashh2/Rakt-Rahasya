'use client'

import { useState } from 'react'
import { Save, X } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { syncOrSaveCycleLog } from '@/lib/api'

interface DayLogModalProps {
  date: Date
  onClose: () => void
  onComplete: (data: {
    date: Date
    flowIntensity: 'light' | 'medium' | 'heavy' | null
    symptoms: string[]
    mood: string
    notes: string
    selfCare: string[]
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
  'Nausea',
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
]

export default function DayLogModal({ date, onClose, onComplete }: DayLogModalProps) {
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
    if (!flowIntensity) return
    setIsSubmitting(true)

    try {
      const result = await syncOrSaveCycleLog({
        date: date.toISOString(),
        flowIntensity,
        symptoms,
        mood: mood || 'calm',
        notes,
        selfCare,
      }).catch(() => ({ synced: false }))

      toast.success(result.synced ? 'Saved to account' : 'Saved locally')

      onComplete({
        date,
        flowIntensity,
        symptoms,
        mood: mood || 'calm',
        notes,
        selfCare,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[var(--bg-card)] border border-[color:var(--hairline-strong)] rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[color:var(--hairline)]">
          <div>
            <h2 className="text-lg font-medium text-[var(--ink-primary)]">Log entry</h2>
            <p className="text-xs font-mono text-[var(--ink-muted)] mt-0.5">
              {format(date, 'EEEE, MMM d, yyyy')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div>
          <p className="text-xs font-medium text-[var(--ink-secondary)] mb-2.5">Flow intensity</p>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { value: 'light', label: 'Light', description: 'Spotting or light' },
                { value: 'medium', label: 'Medium', description: 'Regular flow' },
                { value: 'heavy', label: 'Heavy', description: 'Frequent changes' },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFlowIntensity(option.value)}
                className={`p-3 rounded-lg border text-left transition-colors duration-150 ${
                  flowIntensity === option.value
                    ? 'bg-[var(--bg-raised)] border-[color:var(--accent)]'
                    : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)]'
                }`}
              >
                <div className="text-sm font-medium text-[var(--ink-primary)]">{option.label}</div>
                <div className="text-xs text-[var(--ink-muted)] mt-0.5">{option.description}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-[var(--ink-secondary)] mb-2.5">Mood</p>
          <div className="grid grid-cols-4 gap-2">
            {moodOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setMood(option.id)}
                className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors duration-150 ${
                  mood === option.id
                    ? 'bg-[var(--bg-raised)] border-[color:var(--accent)] text-[var(--ink-primary)]'
                    : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-[var(--ink-secondary)] mb-2.5">Symptoms</p>
          <div className="grid grid-cols-3 gap-2">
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

        <div>
          <p className="text-xs font-medium text-[var(--ink-secondary)] mb-2.5">Self-care</p>
          <div className="grid grid-cols-3 gap-2">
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

        <div>
          <p className="text-xs font-medium text-[var(--ink-secondary)] mb-2">Notes</p>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes"
            rows={3}
            className="input-surface resize-none"
          />
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!flowIntensity || isSubmitting}
          className="btn-primary w-full disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Save className="w-4 h-4" strokeWidth={1.5} />
          <span>{isSubmitting ? 'Saving...' : 'Save log entry'}</span>
        </button>
      </div>
    </div>
  )
}
