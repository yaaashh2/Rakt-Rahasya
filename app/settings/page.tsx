'use client'

import { useEffect, useState } from 'react'
import { Download, Moon, Save, Sun, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import AppShell from '@/components/AppShell'
import { useTheme } from '@/components/ThemeProvider'
import {
  clearAuthSession,
  clearLocalCache,
  fetchCycleLogs,
  fetchReminders,
  getProfile,
  hasAuthToken,
  updateProfile,
} from '@/lib/api'

type NotificationKey =
  | 'periodReminder'
  | 'ovulationReminder'
  | 'waterReminder'
  | 'selfCareReminder'
  | 'productRefillReminder'

type PrivacyKey = 'anonymousMode' | 'dataSharing' | 'locationSharing'

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme()
  const [signedIn, setSignedIn] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [notifications, setNotifications] = useState({
    periodReminder: true,
    ovulationReminder: true,
    waterReminder: true,
    selfCareReminder: true,
    productRefillReminder: false,
    reminderTime: '09:00',
  })

  const [privacy, setPrivacy] = useState({
    dataSharing: false,
    anonymousMode: true,
    locationSharing: false,
  })

  const [language, setLanguage] = useState('en')

  useEffect(() => {
    if (!hasAuthToken()) {
      setSignedIn(false)
      return
    }
    setSignedIn(true)
    getProfile()
      .then((profile) => {
        if (profile.preferences?.notifications) {
          setNotifications((prev) => ({ ...prev, ...profile.preferences.notifications }))
        }
        if (profile.preferences?.privacy) {
          setPrivacy((prev) => ({ ...prev, ...profile.preferences.privacy }))
        }
        if (profile.preferences?.language) {
          setLanguage(profile.preferences.language)
        }
      })
      .catch(() => {
        if (!hasAuthToken()) setSignedIn(false)
      })
  }, [])

  const handleNotificationToggle = (key: NotificationKey) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const handlePrivacyToggle = (key: PrivacyKey) => {
    setPrivacy((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const handleSavePreferences = async () => {
    if (!signedIn) {
      toast('Sign in to save preferences to your account')
      return
    }
    setIsSaving(true)
    try {
      await updateProfile({
        preferences: {
          theme,
          language,
          notifications,
          privacy,
        },
      })
      toast.success('Preferences saved to your account')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save preferences')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDataExport = async () => {
    if (!signedIn) {
      toast.error('Sign in to export your account backup')
      return
    }
    try {
      const [profile, logs, reminders] = await Promise.all([
        getProfile(),
        fetchCycleLogs(),
        fetchReminders(),
      ])
      const payload = JSON.stringify({ profile, logs, reminders }, null, 2)
      const blob = new Blob([payload], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'rakt-rahasya-backup.json'
      link.click()
      URL.revokeObjectURL(url)
      toast.success('Exported account backup')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not export backup')
    }
  }

  const handleClearLocalData = () => {
    clearLocalCache()
    if (signedIn) {
      clearAuthSession()
      setSignedIn(false)
    }
    toast.success('Cleared session and browser data')
  }

  return (
    <AppShell
      title="Settings"
      subtitle="Appearance, notification schedule, privacy controls, and account data"
      action={
        signedIn ? (
          <button
            type="button"
            onClick={handleSavePreferences}
            disabled={isSaving}
            className="btn-primary py-2 px-4 text-xs sm:text-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" strokeWidth={1.5} />
            <span>{isSaving ? 'Saving...' : 'Save changes'}</span>
          </button>
        ) : undefined
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-6">
          <div className="card-dark space-y-4">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Appearance</h2>
            <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-deep)] border border-[color:var(--hairline)]">
              <div className="flex items-center gap-3">
                {theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                ) : (
                  <Sun className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                )}
                <div>
                  <p className="text-sm font-medium text-[var(--ink-primary)]">Color theme</p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {theme === 'dark' ? 'Dark graphite' : 'Light paper'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className={`w-10 h-5 rounded-full relative transition-colors duration-150 ${
                  theme === 'dark' ? 'bg-[var(--accent-fill)]' : 'bg-[var(--ink-primary)]'
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-transform duration-150 ${
                    theme === 'dark' ? 'right-1' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="card-dark space-y-3">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Notifications</h2>
            {([
              {
                key: 'periodReminder',
                label: 'Period reminders',
                description: 'Notify before expected period start',
              },
              {
                key: 'ovulationReminder',
                label: 'Ovulation alerts',
                description: 'Highlight predicted fertile days',
              },
              {
                key: 'waterReminder',
                label: 'Hydration prompts',
                description: 'Daily water reminder',
              },
              {
                key: 'selfCareReminder',
                label: 'Rest & care prompts',
                description: 'Evening check-in alerts',
              },
              {
                key: 'productRefillReminder',
                label: 'Supply restock alerts',
                description: 'Reminder to check menstrual supplies',
              },
            ] as const).map((setting) => (
              <div
                key={setting.key}
                className="flex items-center justify-between p-3.5 rounded-lg bg-[var(--bg-deep)] border border-[color:var(--hairline)]"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--ink-primary)]">{setting.label}</p>
                  <p className="text-xs text-[var(--ink-muted)]">{setting.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNotificationToggle(setting.key)}
                  aria-label={`Toggle ${setting.label}`}
                  className={`w-10 h-5 rounded-full relative transition-colors duration-150 ${
                    notifications[setting.key]
                      ? 'bg-[var(--accent-fill)]'
                      : 'bg-[var(--bg-raised)] border border-[color:var(--hairline-strong)]'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-transform duration-150 ${
                      notifications[setting.key] ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            ))}

            <div className="pt-2">
              <label className="text-xs text-[var(--ink-secondary)] block mb-1.5">
                Preferred reminder time
              </label>
              <input
                type="time"
                value={notifications.reminderTime}
                onChange={(e) =>
                  setNotifications((prev) => ({ ...prev, reminderTime: e.target.value }))
                }
                className="input-surface font-mono tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="card-dark space-y-3">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Privacy &amp; security</h2>
            {([
              {
                key: 'anonymousMode',
                label: 'Anonymous mode',
                description: 'Hide identity when posting in Truth Circle',
              },
              {
                key: 'dataSharing',
                label: 'Anonymized insights sharing',
                description: 'Contribute de-identified patterns to research',
              },
              {
                key: 'locationSharing',
                label: 'Regional resource lookup',
                description: 'Prefer nearby support listings in Resources',
              },
            ] as const).map((setting) => (
              <div
                key={setting.key}
                className="flex items-center justify-between p-3.5 rounded-lg bg-[var(--bg-deep)] border border-[color:var(--hairline)]"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--ink-primary)]">{setting.label}</p>
                  <p className="text-xs text-[var(--ink-muted)]">{setting.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handlePrivacyToggle(setting.key)}
                  aria-label={`Toggle ${setting.label}`}
                  className={`w-10 h-5 rounded-full relative transition-colors duration-150 ${
                    privacy[setting.key]
                      ? 'bg-[var(--accent-fill)]'
                      : 'bg-[var(--bg-raised)] border border-[color:var(--hairline-strong)]'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-transform duration-150 ${
                      privacy[setting.key] ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          <div className="card-dark space-y-3">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Language preference</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { code: 'en', label: 'English', tag: 'EN' },
                { code: 'hi', label: 'Hindi', tag: 'HI' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`p-3.5 rounded-lg border text-left flex items-center gap-3 transition-colors duration-150 ${
                    language === lang.code
                      ? 'bg-[var(--bg-raised)] border-[color:var(--accent)]'
                      : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)]'
                  }`}
                >
                  <span className="text-xs font-mono text-[var(--ink-muted)]">{lang.tag}</span>
                  <span className="text-sm font-medium text-[var(--ink-primary)]">{lang.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="card-dark space-y-3">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Data management</h2>
            <button
              type="button"
              onClick={handleDataExport}
              className="w-full p-3.5 rounded-lg bg-[var(--bg-deep)] border border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)] flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-3 text-left">
                <Download className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                <div>
                  <p className="text-sm font-medium text-[var(--ink-primary)]">Export JSON</p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Download your synced profile, logs, and reminders
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={handleClearLocalData}
              className="w-full p-3.5 rounded-lg bg-[var(--bg-deep)] border border-[color:var(--hairline)] hover:border-[color:var(--accent)] flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-3 text-left">
                <Trash2 className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
                <div>
                  <p className="text-sm font-medium text-[var(--ink-primary)]">
                    Sign out &amp; clear browser data
                  </p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Removes local tokens and cached session records from this browser
                  </p>
                </div>
              </div>
            </button>

            <p className="text-xs text-[var(--ink-muted)] pt-2">
              Built by{' '}
              <a
                href="https://github.com/yaaashh2"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] underline underline-offset-4 transition-colors"
              >
                Yash Chauhan
              </a>{' '}
              for women&apos;s health privacy and awareness.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
