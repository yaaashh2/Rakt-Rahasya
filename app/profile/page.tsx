'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Download, Globe, LogIn, LogOut, Save, Shield, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import AppShell from '@/components/AppShell'
import {
  UserProfile,
  clearAuthSession,
  deleteAccount,
  fetchCycleLogs,
  getProfile,
  hasAuthToken,
  updateProfile,
} from '@/lib/api'

const avatars = [
  { id: 1, initial: 'RR', name: 'Rosewood' },
  { id: 2, initial: 'SL', name: 'Slate' },
  { id: 3, initial: 'SG', name: 'Sage' },
  { id: 4, initial: 'LN', name: 'Luna' },
  { id: 5, initial: 'NV', name: 'Nova' },
  { id: 6, initial: 'IR', name: 'Iris' },
]

export default function ProfilePage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'profile' | 'health'>('profile')
  const [selectedAvatar, setSelectedAvatar] = useState(1)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [signedIn, setSignedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [weight, setWeight] = useState('')
  const [cycleLength, setCycleLength] = useState('28')
  const [periodLength, setPeriodLength] = useState('5')
  const [lastPeriod, setLastPeriod] = useState('')

  useEffect(() => {
    if (!hasAuthToken()) {
      setSignedIn(false)
      setIsLoading(false)
      return
    }

    setSignedIn(true)
    getProfile()
      .then((data) => {
        setProfile(data)
        setName(data.name || '')
        setSelectedAvatar(Number(data.avatar) || 1)
        setAge(data.age ? String(data.age) : '')
        setWeight(data.weight ? String(data.weight) : '')
        setCycleLength(data.cycleLength ? String(data.cycleLength) : '28')
        setPeriodLength(data.periodLength ? String(data.periodLength) : '5')
        setLastPeriod(data.lastPeriodDate ? String(data.lastPeriodDate).slice(0, 10) : '')
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : 'Unable to load profile')
        if (!hasAuthToken()) setSignedIn(false)
      })
      .finally(() => setIsLoading(false))
  }, [])

  const handleSaveHealth = async () => {
    if (!signedIn) {
      toast.error('Please sign in first')
      return
    }
    setIsSaving(true)
    try {
      const response = await updateProfile({
        name: name.trim(),
        avatar: String(selectedAvatar),
        age: Number(age),
        weight: Number(weight),
        cycleLength: Number(cycleLength),
        periodLength: Number(periodLength),
        lastPeriodDate: lastPeriod,
      })
      setProfile(response.user)
      localStorage.setItem(
        'user',
        JSON.stringify({
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          avatar: response.user.avatar,
          isGuest: response.user.isGuest,
        })
      )
      toast.success('Profile saved to your account')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update profile')
    } finally {
      setIsSaving(false)
    }
  }

  const handleExportCsv = async () => {
    if (!signedIn) {
      toast.error('Sign in to export your account logs')
      return
    }
    try {
      const logs = await fetchCycleLogs()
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
      toast.success(`Exported ${logs.length} entries`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not export logs')
    }
  }

  const handleSignOut = () => {
    clearAuthSession()
    setSignedIn(false)
    setProfile(null)
    toast.success('Signed out')
    router.push('/login')
  }

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Permanently delete your account, cycle logs, reminders, and community posts? This cannot be undone.'
    )
    if (!confirmed) return
    setIsDeleting(true)
    try {
      await deleteAccount()
      clearAuthSession()
      toast.success('Account deleted')
      router.push('/')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete account')
    } finally {
      setIsDeleting(false)
    }
  }

  const userInitials = profile?.name
    ? profile.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join('')
    : avatars.find((a) => a.id === selectedAvatar)?.initial || 'RR'

  return (
    <AppShell
      title="Profile"
      subtitle={profile?.name ? `Member: ${profile.name}` : 'Account and cycle baseline settings'}
      action={
        signedIn ? (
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
        ) : undefined
      }
    >
      {!isLoading && !signedIn ? (
        <div className="card-dark p-8 text-center space-y-4 max-w-lg mx-auto">
          <h2 className="text-base font-medium text-[var(--ink-primary)]">
            Sign in to manage your profile
          </h2>
          <p className="text-xs leading-5 text-[var(--ink-secondary)]">
            Each member gets a private profile, isolated cycle history, data export, and full account deletion control.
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
      ) : isLoading ? (
        <div className="card-dark p-8 text-center text-sm text-[var(--ink-muted)]">
          Loading profile...
        </div>
      ) : activeTab === 'profile' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="card-dark space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-[var(--bg-raised)] border border-[color:var(--hairline-strong)] flex items-center justify-center font-mono text-base font-medium text-[var(--ink-primary)]">
                  {userInitials}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-medium text-[var(--ink-primary)] truncate">
                    {profile?.name || 'Member'}
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] truncate">
                    {profile?.email || 'Connected account'}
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
                    {age || '—'}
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
                    <p className="text-xs text-[var(--ink-muted)]">Download your account cycle logs</p>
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
                    <p className="text-xs text-[var(--ink-muted)]">English · Hindi preferences</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-[var(--bg-raised)]/60 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <LogOut className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-[var(--ink-primary)]">Sign out</span>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={isDeleting}
                className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-[var(--bg-raised)]/60 transition-colors text-left disabled:opacity-50"
              >
                <div className="flex items-center gap-3">
                  <Trash2 className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-medium text-[var(--ink-primary)]">
                      {isDeleting ? 'Deleting account...' : 'Delete account'}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Permanently remove all synced data
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 card-dark space-y-4">
            <h2 className="text-base font-medium text-[var(--ink-primary)]">Display name &amp; badge</h2>
            <label className="block">
              <span className="text-xs text-[var(--ink-secondary)] block mb-1.5">Name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-surface"
              />
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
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
              <span>{isSaving ? 'Saving...' : 'Save profile'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="max-w-xl card-dark space-y-5">
          <h2 className="text-base font-medium text-[var(--ink-primary)]">Cycle baseline</h2>

          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs text-[var(--ink-secondary)] block mb-1.5">Age</span>
              <input
                type="number"
                min={10}
                max={100}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="input-surface font-mono tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[var(--ink-secondary)] block mb-1.5">Weight (kg)</span>
              <input
                type="number"
                min={20}
                max={300}
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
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
                min={20}
                max={45}
                value={cycleLength}
                onChange={(e) => setCycleLength(e.target.value)}
                className="input-surface font-mono tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[var(--ink-secondary)] block mb-1.5">
                Period length (days)
              </span>
              <input
                type="number"
                min={1}
                max={12}
                value={periodLength}
                onChange={(e) => setPeriodLength(e.target.value)}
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
