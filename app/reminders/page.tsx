'use client'

import { useState } from 'react'
import { Bell, Calendar, Clock, Coffee, Droplets, HeartPulse, Plus, Trash2, X } from 'lucide-react'
import AppShell from '@/components/AppShell'

const initialReminders = [
  {
    id: 1,
    type: 'period',
    title: 'Period reminder',
    message: 'Period expected in 2 days. Check supplies ahead of time.',
    time: '09:00',
    frequency: 'Monthly',
    isActive: true,
    nextTrigger: '2026-01-28',
  },
  {
    id: 2,
    type: 'ovulation',
    title: 'Ovulation window',
    message: 'Entering predicted fertile window. Keep logging daily symptoms.',
    time: '10:00',
    frequency: 'Monthly',
    isActive: true,
    nextTrigger: '2026-01-14',
  },
  {
    id: 3,
    type: 'water',
    title: 'Hydration check',
    message: 'Drink water steadily across active cycle days.',
    time: '12:00',
    frequency: 'Daily',
    isActive: true,
    nextTrigger: '2026-01-16',
  },
  {
    id: 4,
    type: 'self_care',
    title: 'Evening rest prompt',
    message: 'Wind down gently with stretching or quiet reading.',
    time: '18:00',
    frequency: 'Daily',
    isActive: false,
    nextTrigger: '2026-01-16',
  },
]

const reminderTypes = [
  { id: 'period', label: 'Period alert', icon: HeartPulse },
  { id: 'ovulation', label: 'Ovulation window', icon: Calendar },
  { id: 'water', label: 'Hydration', icon: Droplets },
  { id: 'self_care', label: 'Rest prompt', icon: Coffee },
]

export default function RemindersPage() {
  const [reminders, setReminders] = useState(initialReminders)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newTime, setNewTime] = useState('09:00')
  const [newType, setNewType] = useState('water')

  const toggleReminder = (id: number) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isActive: !r.isActive } : r))
    )
  }

  const deleteReminder = (id: number) => {
    setReminders((prev) => prev.filter((r) => r.id !== id))
  }

  const addReminder = () => {
    if (!newTitle.trim()) return
    setReminders((prev) => [
      {
        id: Date.now(),
        type: newType,
        title: newTitle.trim(),
        message: 'Custom scheduled cycle check-in reminder.',
        time: newTime,
        frequency: 'Daily',
        isActive: true,
        nextTrigger: '2026-12-29',
      },
      ...prev,
    ])
    setNewTitle('')
    setShowAddModal(false)
  }

  const getReminderIcon = (type: string) => {
    const found = reminderTypes.find((rt) => rt.id === type)
    const Icon = found?.icon || Bell
    return <Icon className="w-[18px] h-[18px] text-[var(--ink-muted)]" strokeWidth={1.5} />
  }

  return (
    <AppShell
      title="Reminders"
      subtitle="Manage period, ovulation, hydration, and rest notifications"
      action={
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="btn-primary py-2 px-4 text-xs sm:text-sm"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>Add reminder</span>
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="card-dark p-5">
            <p className="text-xs text-[var(--ink-muted)] mb-1">Active</p>
            <p className="text-2xl font-mono tabular-nums font-medium text-[var(--ink-primary)]">
              {reminders.filter((r) => r.isActive).length}
            </p>
          </div>
          <div className="card-dark p-5">
            <p className="text-xs text-[var(--ink-muted)] mb-1">Daily</p>
            <p className="text-2xl font-mono tabular-nums font-medium text-[var(--ink-primary)]">
              {reminders.filter((r) => r.frequency === 'Daily').length}
            </p>
          </div>
          <div className="card-dark p-5">
            <p className="text-xs text-[var(--ink-muted)] mb-1">Monthly</p>
            <p className="text-2xl font-mono tabular-nums font-medium text-[var(--ink-primary)]">
              {reminders.filter((r) => r.frequency === 'Monthly').length}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3">
            {reminders.map((reminder) => (
              <div key={reminder.id} className="card-dark p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[var(--bg-raised)] border border-[color:var(--hairline)] flex items-center justify-center shrink-0">
                      {getReminderIcon(reminder.type)}
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-[var(--ink-primary)]">
                        {reminder.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs font-mono text-[var(--ink-muted)] mt-0.5">
                        <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{reminder.time}</span>
                        <span>·</span>
                        <span>{reminder.frequency}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleReminder(reminder.id)}
                      aria-label={`Toggle ${reminder.title}`}
                      className={`w-10 h-5 rounded-full relative transition-colors duration-150 ${
                        reminder.isActive ? 'bg-[var(--accent-fill)]' : 'bg-[var(--bg-raised)] border border-[color:var(--hairline-strong)]'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-transform duration-150 ${
                          reminder.isActive ? 'right-1' : 'left-1'
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteReminder(reminder.id)}
                      aria-label={`Delete ${reminder.title}`}
                      className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <p className="text-xs leading-5 text-[var(--ink-secondary)]">{reminder.message}</p>

                <div className="pt-2 border-t border-[color:var(--hairline)] text-[11px] font-mono text-[var(--ink-muted)]">
                  Next:{' '}
                  {new Date(`${reminder.nextTrigger}T12:00:00Z`).toLocaleDateString('en-US', {
                    timeZone: 'UTC',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 card-dark space-y-4">
            <h2 className="text-sm font-medium text-[var(--ink-primary)]">Quick presets</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {reminderTypes.map((type) => {
                const Icon = type.icon
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => {
                      setNewType(type.id)
                      setNewTitle(type.label)
                      setShowAddModal(true)
                    }}
                    className="p-3 rounded-lg bg-[var(--bg-deep)] border border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)] text-left space-y-1.5 transition-colors duration-150"
                  >
                    <Icon className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                    <p className="text-xs font-medium text-[var(--ink-primary)]">{type.label}</p>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="card-dark max-w-md w-full p-6 space-y-4 border-[color:var(--hairline-strong)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-medium text-[var(--ink-primary)]">Add reminder</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <input
              type="text"
              placeholder="Reminder title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="input-surface"
            />

            <input
              type="time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="input-surface font-mono tabular-nums"
            />

            <button type="button" onClick={addReminder} className="btn-primary w-full">
              Save reminder
            </button>
          </div>
        </div>
      )}
    </AppShell>
  )
}
