'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Download, Globe, LogOut, Save, Shield, User } from 'lucide-react'
import toast from 'react-hot-toast'
import AppShell from '@/components/AppShell'
import {
  UserProfile,
  getProfile,
  getStoredLogs,
  getStoredProfile,
  hasAuthToken,
  saveStoredProfile,
  updateProfile,
} from '@/lib/api'

const avatars = [
  { id: 1, initial: 'AR', name: 'Aria' },
  { id: 2, initial: 'MY', name: 'Maya' },
  { id: 3, initial: 'ZR', name: 'Zara' },
  { id: 4, initial: 'LN', name: 'Luna' },
  { id: 5, initial: 'NV', name: 'Nova' },
  { id: 6, initial: 'IR', name: 'Iris' },
  { id: 7, initial: 'SG', name: 'Sage' },
  { id: 8, initial: 'RB', name: 'Ruby' },
  { id: 9, initial: 'VR', name: 'Vera' },
]

export default function ProfilePage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'profile' | 'health'>('profile')
  const [selectedAvatar, setSelectedAvatar] = useState(1)
  const [profile, setProfile] = useState<Partial<UserProfile> | null>(null)
  const [signedIn, setSignedIn] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const [age, setAge] = useState(22)
  const [weight, setWeight] = useState(58)
  const [cycleLength, setCycleLength] = useState(28)
  const [periodLength, setPeriodLength] = useState(5)
  const [lastPeriod, setLastPeriod] = useState('2026-12-24')

  useEffect(() => {
    setSignedIn(hasAuthToken())
    const local = getStoredProfile()
    if (local) {
      setProfile(local)
      if (local.avatar) setSelectedAvatar(Number(local.avatar) || 1)
      if (local.age) setAge(local.age)
      if (local.weight) setWeight(local.weight)
      if (local.cycleLength) setCycleLength(local.cycleLength)
      if (local.periodLength) setPeriodLength(local.periodLength)
      if (local.lastPeriodDate) setLastPeriod(local.lastPeriodDate.slice(0, 10))
    }

    if (!hasAuthToken()) return

    getProfile()
      .then((data) => {
        setProfile(data)
        setSelectedAvatar(Number(data.avatar) || 1)
        if (data.age) setAge(data.age)
        if (data.weight) setWeight(data.weight)
        if (data.cycleLength) setCycleLength(data.cycleLength)
        if (data.periodLength) setPeriodLength(data.periodLength)
        if (data.lastPeriodDate) setLastPeriod(data.lastPeriodDate.slice(0, 10))
      })
      .catch(() => {
        // Keep local data silently if offline
      })
  }, [])

  const handleSaveHealth = async () => {
    setIsSaving(true)
    const updates: Partial<UserProfile> = {
      avatar: String(selectedAvatar),
      age: Number(age),
      weight: Number(weight),
      cycleLength: Number(cycleLength),
      periodLength: Number(periodLength),
      lastPeriodDate: lastPeriod,
    }
    saveStoredProfile(updates)
    try {
      if (hasAuthToken()) {
        await updateProfile(updates)
        toast.success('Profile synced to account')
      } else {
        toast.success('Profile saved locally')
      }
    } catch {
      toast.success('Profile saved locally')
    } finally {
      setIsSaving(false)
    }
  }

  const handleExportCsv = () => {
    const logs = getStoredLogs()
    const rows = [
      ['Date', 'Flow', 'Mood', 'Symptoms', 'SelfCare', 'Notes'].join(','),
      ...logs.map((l) =>
        [
          l.date.slice(0, 10),
          l.flowIntensity,
          l.mood,
          `"${l.symptoms.join('; ')}"`,
          `"${l.selfCare.join('; ')}"`,
          `"${(l.notes || '').replace(/"/g, '""')}"`,
        ].join(',')
      ),
    ].join('\n')
    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'rakt-rahasya-cycle-logs.csv'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Exported CSV')
  }

  const handleSignOut = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setSignedIn(false)
    toast.success('Signed out')
    router.push('/login')
  }

  const selectedAvatarObj = avatars.find((a) => a.id === selectedAvatar) || avatars[0]

  return (
    <AppShell
      title="Profile"
      subtitle={profile?.name ? `Member: ${profile.name}` : 'Personal baseline and avatar settings'}
      action={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              activeTab === 'profile'
                ? 'bg-[var(--bg-raised)] border-[color:var(--hairline-strong)] text-[var(--ink-primary)]'
                : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            Account
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('health')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              activeTab === 'health'
                ? 'bg-[var(--bg-raised)] border-[color:var(--hairline-strong)] text-[var(--ink-primary)]'
                : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            Health baseline
          </button>
        </div>
      }
    >
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="card-dark space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-[var(--bg-raised)] border border-[color:var(--hairline-strong)] flex items-center justify-center font-mono text-base font-medium text-[var(--ink-primary)]">
                  {selectedAvatarObj.initial}
                </div>
                <div>
                  <h2 className="text-lg font-medium text-[var(--ink-primary)]">
                    {profile?.name || selectedAvatarObj.name}
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {signedIn ? profile?.email || 'Connected account' : 'Local browser profile'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[color:var(--hairline)]">
                <div>
                  <p className="text-xs text-[var(--ink-muted)]">Cycle</p>
                  <p className="text-lg font-mono tabular-nums font-medium text-[var(--ink-primary)]">
                    {cycleLength}d
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--ink-muted)]">Period</p>
                  <p className="text-lg font-mono tabular-nums font-medium text-[var(--ink-primary)]">
                    {periodLength}d
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--ink-muted)]">Age</p>
                  <p className="text-lg font-mono tabular-nums font-medium text-[var(--ink-primary)]">
                    {age}
                  </p>
                </div>
              </div>
            </div>

            <div className="card-dark p-0 overflow-hidden divide-y divide-[color:var(--hairline)]">
              <button
                type="button"
                onClick={handleExportCsv}
                className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-[var(--bg-raised)]/60 transition-colors"
              >
                <div className="flex items-center gap-3 text-left">
                  <Download className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-medium text-[var(--ink-primary)]">Export CSV</p>
                    <p className="text-xs text-[var(--ink-muted)]">Download recorded cycle logs</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
              </button>

              <Link
                href="/settings"
                className="px-5 py-3.5 flex items-center justify-between hover:bg-[var(--bg-raised)]/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Shield className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-medium text-[var(--ink-primary)]">Privacy &amp; theme</p>
                    <p className="text-xs text-[var(--ink-muted)]">Manage notifications and appearance</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
              </Link>

              <div className="px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Globe className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-medium text-[var(--ink-primary)]">Languages</p>
                    <p className="text-xs text-[var(--ink-muted)]">English · Hindi support</p>
                  </div>
                </div>
              </div>

              {signedIn ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-[var(--bg-raised)]/60 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <LogOut className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
                    <span className="text-sm font-medium text-[var(--ink-primary)]">Sign out</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                </button>
              ) : (
                <Link
                  href="/login"
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-[var(--bg-raised)]/60 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <User className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
                    <div>
                      <p className="text-sm font-medium text-[var(--ink-primary)]">Sign in or register</p>
                      <p className="text-xs text-[var(--ink-muted)]">Connect your Express backend account</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 card-dark space-y-4">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Profile badge</h2>
            <div className="grid grid-cols-3 gap-3">
              {avatars.map((avatar) => (
                <button
                  key={avatar.id}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar.id)}
                  className={`p-4 rounded-xl border text-center transition-colors duration-150 ${
                    selectedAvatar === avatar.id
                      ? 'bg-[var(--bg-raised)] border-[color:var(--accent)]'
                      : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)]'
                  }`}
                >
                  <div className="text-base font-mono font-medium text-[var(--ink-primary)] mb-1">
                    {avatar.initial}
                  </div>
                  <div className="text-xs text-[var(--ink-secondary)]">{avatar.name}</div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSaveHealth}
              disabled={isSaving}
              className="btn-primary mt-2"
            >
              <Save className="w-4 h-4" strokeWidth={1.5} />
              <span>{isSaving ? 'Saving...' : 'Save profile badge'}</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'health' && (
        <div className="max-w-xl card-dark space-y-5">
          <h2 className="text-base font-medium text-[var(--ink-primary)]">Cycle baseline</h2>

          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs text-[var(--ink-secondary)] block mb-1.5">Age</span>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="input-surface font-mono tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[var(--ink-secondary)] block mb-1.5">Weight (kg)</span>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="input-surface font-mono tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs text-[var(--ink-secondary)] block mb-1.5">
                Cycle length (days)
              </span>
              <input
                type="number"
                value={cycleLength}
                onChange={(e) => setCycleLength(Number(e.target.value))}
                className="input-surface font-mono tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[var(--ink-secondary)] block mb-1.5">
                Period length (days)
              </span>
              <input
                type="number"
                value={periodLength}
                onChange={(e) => setPeriodLength(Number(e.target.value))}
                className="input-surface font-mono tabular-nums"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs text-[var(--ink-secondary)] block mb-1.5">
              Last period start date
            </span>
            <input
              type="date"
              value={lastPeriod}
              onChange={(e) => setLastPeriod(e.target.value)}
              className="input-surface font-mono tabular-nums"
            />
          </label>

          <button
            type="button"
            onClick={handleSaveHealth}
            disabled={isSaving}
            className="btn-primary w-full"
          >
            <Save className="w-4 h-4" strokeWidth={1.5} />
            <span>{isSaving ? 'Saving...' : 'Save health baseline'}</span>
          </button>
        </div>
      )}
    </AppShell>
  )
}
