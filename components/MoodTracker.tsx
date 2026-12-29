'use client'

import { Coffee, Frown, Heart, Meh, Moon, Smile, Sun, Zap } from 'lucide-react'

interface MoodTrackerProps {
  currentMood: string
  onMoodChange: (mood: string) => void
}

const moodOptions = [
  { id: 'happy', icon: Smile, label: 'Happy', note: 'Steady upbeat energy today' },
  { id: 'sad', icon: Frown, label: 'Sad', note: 'Low mood noted for your journal' },
  { id: 'calm', icon: Meh, label: 'Calm', note: 'Balanced baseline state recorded' },
  { id: 'energetic', icon: Zap, label: 'Energetic', note: 'Higher focus and drive logged' },
  { id: 'tired', icon: Coffee, label: 'Tired', note: 'Prioritize hydration and early rest' },
  { id: 'anxious', icon: Moon, label: 'Anxious', note: 'Tracked alongside cycle phase shifts' },
  { id: 'peaceful', icon: Sun, label: 'Peaceful', note: 'Relaxed state logged for today' },
  { id: 'loved', icon: Heart, label: 'Supported', note: 'Positive emotional check-in saved' },
]

export default function MoodTracker({ currentMood, onMoodChange }: MoodTrackerProps) {
  const activeOption = moodOptions.find((m) => m.id === currentMood)

  return (
    <div className="card-dark">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-medium text-[var(--ink-primary)]">Mood check-in</h2>
        <span className="text-xs font-mono text-[var(--ink-muted)]">
          {activeOption?.label || 'Unset'}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {moodOptions.map((mood) => {
          const Icon = mood.icon
          const selected = currentMood === mood.id
          return (
            <button
              key={mood.id}
              type="button"
              onClick={() => onMoodChange(mood.id)}
              className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-lg border text-center transition-colors duration-150 ${
                selected
                  ? 'bg-[var(--bg-raised)] border-[color:var(--accent)] text-[var(--ink-primary)]'
                  : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] text-[var(--ink-secondary)] hover:border-[color:var(--hairline-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Icon
                className="w-[18px] h-[18px]"
                strokeWidth={1.5}
                style={{ color: selected ? 'var(--accent)' : 'var(--ink-muted)' }}
              />
              <span className="text-xs font-medium">{mood.label}</span>
            </button>
          )
        })}
      </div>

      {activeOption ? (
        <div className="mt-4 px-3.5 py-2.5 bg-[var(--bg-raised)] border border-[color:var(--hairline)] rounded-lg">
          <p className="text-xs text-[var(--ink-secondary)]">
            <span className="text-[var(--ink-primary)] font-medium">{activeOption.label}</span>
            {' — '}
            {activeOption.note}
          </p>
        </div>
      ) : (
        <div className="mt-4 px-3.5 py-2.5 bg-[var(--bg-raised)] border border-[color:var(--hairline)] rounded-lg">
          <p className="text-xs text-[var(--ink-muted)]">
            No mood logged yet. Select how you feel or sign in to save daily check-ins.
          </p>
        </div>
      )}
    </div>
  )
}
