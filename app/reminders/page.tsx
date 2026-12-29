'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Bell, Calendar, Clock, Coffee, Droplets, HeartPulse, LogIn, Plus, Trash2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import AppShell from '@/components/AppShell'
import {
  ReminderItem,
  createReminder,
  deleteReminder,
  fetchReminders,
  hasAuthToken,
  updateReminder,
} from '@/lib/api'
import { formatIsoDateMedium, todayLocalDateString } from '@/lib/cycle'

const reminderTypes = [
  { id: 'period' as const, label: 'Period alert', icon: HeartPulse },
  { id: 'ovulation' as const, label: 'Ovulation window', icon: Calendar },
  { id: 'water' as const, label: 'Hydration', icon: Droplets },
  { id: 'self_care' as const, label: 'Rest prompt', icon: Coffee },
]

export default function RemindersPage() {
  const [signedIn, setSignedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [reminders, setReminders] = useState<ReminderItem[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newTime, setNewTime] = useState('09:00')
  const [newType, setNewType] = useState<'period' | 'ovulation' | 'water' | 'self_care' | 'custom'>('water')
  const [newFrequency, setNewFrequency] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily')

  useEffect(() => {
    if (!hasAuthToken()) {
      setSignedIn(false)
      setIsLoading(false)
      return
    }
    setSignedIn(true)
    fetchReminders()
      .then((res) => setReminders(res))
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Unable to load reminders'))
      .finally(() => setIsLoading(false))
  }, [])

  const handleToggleReminder = async (reminder: ReminderItem) => {
    try {
      const res = await updateReminder({ id: reminder.id, isActive: !reminder.isActive })
      setReminders((prev) => prev.map((r) => (r.id === reminder.id ? res.reminder : r)))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update reminder')
    }
  }

  const handleDeleteReminder = async (id: string) => {
    try {
      await deleteReminder(id)
      setReminders((prev) => prev.filter((r) => r.id !== id))
      toast.success('Reminder removed')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete reminder')
    }
  }

  const handleAddReminder = async () => {
    if (!newTitle.trim()) return
    try {
      const res = await createReminder({
        type: newType,
        title: newTitle.trim(),
        message: 'Custom scheduled cycle check-in reminder.',
        time: newTime,
        frequency: newFrequency,
        nextTrigger: todayLocalDateString(new Date()),
      })
      setReminders((prev) => [res.reminder, ...prev])
      setNewTitle('')
      setShowAddModal(false)
      toast.success('Reminder saved')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save reminder')
    }
  }

  const getReminderIcon = (type: string) => {
    const found = reminderTypes.find((rt) => rt.id === type)
    const Icon = found?.icon || Bell
    return <Icon className="w-[18px] h-[18px] text-[var(--ink-muted)]" strokeWidth={1.5} />
  }

  return (
    <AppShell
      title="Reminders"
      subtitle="Save personal period, ovulation, hydration, and rest reminders"
      action={
        signedIn ? (
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn-primary py-2 px-4 text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Add reminder</span>
          </button>
        ) : (
          <Link href="/login" className="btn-primary py-2 px-4 text-xs sm:text-sm">
            <span>Sign in</span>
          </Link>
        )
      }
    >
      {!isLoading && !signedIn ? (
        <div className="card-dark p-8 text-center space-y-4 max-w-lg mx-auto">
          <h2 className="text-base font-medium text-[var(--ink-primary)]">
            Sign in to manage your reminders
          </h2>
          <p className="text-xs leading-5 text-[var(--ink-secondary)]">
            Reminders are saved per account so they stay private and synced across devices.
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
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            <div className="card-dark p-3.5 sm:p-5">
              <p className="text-[11px] sm:text-xs text-[var(--ink-muted)] mb-1">Active</p>
              <p className="text-xl sm:text-2xl font-mono tabular-nums font-medium text-[var(--ink-primary)]">
                {reminders.filter((r) => r.isActive).length}
              </p>
            </div>
            <div className="card-dark p-3.5 sm:p-5">
              <p className="text-[11px] sm:text-xs text-[var(--ink-muted)] mb-1">Daily</p>
              <p className="text-xl sm:text-2xl font-mono tabular-nums font-medium text-[var(--ink-primary)]">
                {reminders.filter((r) => r.frequency === 'Daily').length}
              </p>
            </div>
            <div className="card-dark p-3.5 sm:p-5">
              <p className="text-[11px] sm:text-xs text-[var(--ink-muted)] mb-1">Monthly</p>
              <p className="text-xl sm:text-2xl font-mono tabular-nums font-medium text-[var(--ink-primary)]">
                {reminders.filter((r) => r.frequency === 'Monthly').length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-3">
              {!isLoading && reminders.length === 0 ? (
                <div className="card-dark p-10 text-center space-y-2">
                  <p className="text-sm font-medium text-[var(--ink-primary)]">No reminders yet</p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Use Add reminder or pick a preset on the right to create your first check-in.
                  </p>
                </div>
              ) : (
                reminders.map((reminder) => (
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
                          onClick={() => handleToggleReminder(reminder)}
                          aria-label={`Toggle ${reminder.title}`}
                          className={`w-10 h-5 rounded-full relative transition-colors duration-150 ${
                            reminder.isActive
                              ? 'bg-[var(--accent-fill)]'
                              : 'bg-[var(--bg-raised)] border border-[color:var(--hairline-strong)]'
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
                          onClick={() => handleDeleteReminder(reminder.id)}
                          aria-label={`Delete ${reminder.title}`}
                          className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs leading-5 text-[var(--ink-secondary)]">{reminder.message}</p>

                    <div className="pt-2 border-t border-[color:var(--hairline)] text-[11px] font-mono text-[var(--ink-muted)]">
                      Next: {formatIsoDateMedium(reminder.nextTrigger)}
                    </div>
                  </div>
                ))
              )}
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
                        setNewFrequency(type.id === 'period' || type.id === 'ovulation' ? 'Monthly' : 'Daily')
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
      )}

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

            <div className="grid grid-cols-2 gap-3">
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="input-surface font-mono tabular-nums"
              />
              <select
                value={newFrequency}
                onChange={(e) => setNewFrequency(e.target.value as 'Daily' | 'Weekly' | 'Monthly')}
                className="input-surface"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>

            <button type="button" onClick={handleAddReminder} className="btn-primary w-full">
              Save reminder
            </button>
          </div>
        </div>
      )}
    </AppShell>
  )
}
