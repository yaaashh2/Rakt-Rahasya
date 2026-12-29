'use client'

import { ReactNode, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Activity,
  Bell,
  BookOpen,
  Calendar,
  Compass,
  HeartPulse,
  LogIn,
  Menu,
  Plus,
  Settings,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react'
import Logo from '@/components/Logo'
import { getStoredUser, hasAuthToken } from '@/lib/api'

interface AppShellProps {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
}

const trackItems = [
  { href: '/dashboard', label: 'Overview', icon: Activity },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/log', label: 'Daily log', icon: Plus },
  { href: '/insights', label: 'Insights', icon: TrendingUp },
  { href: '/reminders', label: 'Reminders', icon: Bell },
]

const supportItems = [
  { href: '/education', label: 'Education', icon: BookOpen },
  { href: '/community', label: 'Truth Circle', icon: Users },
  { href: '/resources', label: 'Resources', icon: Compass },
]

const accountItems = [
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Settings },
]

const mobileNavItems = [
  { href: '/dashboard', label: 'Overview', icon: Activity },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/log', label: 'Log', icon: Plus },
  { href: '/insights', label: 'Insights', icon: TrendingUp },
  { href: '/profile', label: 'Profile', icon: User },
]

export default function AppShell({ title, subtitle, action, children }: AppShellProps) {
  const pathname = usePathname()
  const [signedIn, setSignedIn] = useState(false)
  const [userName, setUserName] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    setSignedIn(hasAuthToken())
    const stored = getStoredUser()
    setUserName(stored?.name ?? null)
    setMobileMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [mobileMenuOpen])

  const renderGroup = (
    heading: string,
    items: Array<{ href: string; label: string; icon: typeof Activity }>,
    onNavigate?: () => void
  ) => (
    <div>
      <p className="px-3 mb-2 text-xs font-medium text-[var(--ink-muted)]">{heading}</p>
      <div className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`h-9 px-3 rounded-lg flex items-center gap-2.5 text-sm transition-colors duration-150 ${
                active
                  ? 'bg-[var(--bg-raised)] text-[var(--ink-primary)] font-medium border border-[color:var(--hairline-strong)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-raised)]/50 border border-transparent'
              }`}
            >
              <Icon
                className="w-[18px] h-[18px] shrink-0"
                strokeWidth={1.5}
                style={{ color: active ? 'var(--accent)' : 'var(--ink-muted)' }}
              />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )

  const renderAccountFooter = (onNavigate?: () => void) => (
    <div className="pt-4 border-t border-[color:var(--hairline)]">
      {signedIn ? (
        <Link
          href="/profile"
          onClick={onNavigate}
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)] transition-colors duration-150"
        >
          <div className="min-w-0">
            <p className="text-sm font-medium text-[var(--ink-primary)] truncate">
              {userName || 'Signed in'}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">Synced account</p>
          </div>
          <HeartPulse
            className="w-4 h-4 shrink-0"
            strokeWidth={1.5}
            style={{ color: 'var(--positive)' }}
          />
        </Link>
      ) : (
        <Link
          href="/login"
          onClick={onNavigate}
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)] transition-colors duration-150"
        >
          <div>
            <p className="text-sm font-medium text-[var(--ink-primary)]">Not signed in</p>
            <p className="text-xs text-[var(--ink-muted)]">Sign in to track your cycle</p>
          </div>
          <LogIn
            className="w-4 h-4 shrink-0"
            strokeWidth={1.5}
            style={{ color: 'var(--ink-muted)' }}
          />
        </Link>
      )}
      <p className="px-1 pt-2.5 text-[11px] text-[var(--ink-muted)]">
        Built by{' '}
        <a
          href="https://github.com/yaaashh2"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[var(--ink-primary)] transition-colors"
        >
          Yash Chauhan
        </a>
      </p>
    </div>
  )

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[var(--bg-page)] text-[var(--ink-primary)] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 bg-[var(--bg-deep)] border-r border-[color:var(--hairline)] px-4 py-5 justify-between">
        <div className="space-y-6">
          <div className="px-2">
            <Link href="/" className="inline-flex">
              <Logo size="sm" />
            </Link>
          </div>

          <nav className="space-y-6" aria-label="Primary navigation">
            {renderGroup('Cycle', trackItems)}
            {renderGroup('Care', supportItems)}
            {renderGroup('Account', accountItems)}
          </nav>
        </div>

        {renderAccountFooter()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/60 backdrop-blur-[2px] flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            aria-label="Mobile menu"
            className="w-72 max-w-[82vw] h-full bg-[var(--bg-deep)] border-r border-[color:var(--hairline-strong)] px-4 py-5 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <Link href="/" onClick={() => setMobileMenuOpen(false)} className="inline-flex">
                  <Logo size="sm" />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-raised)]"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <nav className="space-y-6" aria-label="Full mobile navigation">
                {renderGroup('Cycle', trackItems, () => setMobileMenuOpen(false))}
                {renderGroup('Care', supportItems, () => setMobileMenuOpen(false))}
                {renderGroup('Account', accountItems, () => setMobileMenuOpen(false))}
              </nav>
            </div>

            {renderAccountFooter(() => setMobileMenuOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content — min-w-0 prevents wide flex children from overflowing mobile viewport */}
      <div className="flex-1 min-w-0 w-full lg:pl-60 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 min-h-16 bg-[var(--bg-page)]/95 backdrop-blur-sm border-b border-[color:var(--hairline)] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 -ml-1.5 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-raised)] shrink-0"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>
            <Link href="/" className="lg:hidden shrink-0">
              <Logo size="sm" showText={false} />
            </Link>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-medium tracking-tight text-[var(--ink-primary)] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-[var(--ink-muted)] truncate hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {action && <div className="flex items-center gap-2 shrink-0 max-w-full">{action}</div>}
        </header>

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-24 lg:pb-10 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--bg-deep)] border-t border-[color:var(--hairline)] px-1 py-1.5"
      >
        <div className="grid grid-cols-5 gap-0.5 max-w-md mx-auto">
          {mobileNavItems.map((item) => {
            const Icon = item.icon
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-1 py-1.5 rounded-lg transition-colors duration-150 ${
                  active
                    ? 'text-[var(--ink-primary)] bg-[var(--bg-raised)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Icon
                  className="w-[18px] h-[18px]"
                  strokeWidth={1.5}
                  style={{ color: active ? 'var(--accent)' : 'currentColor' }}
                />
                <span className="text-[10px] sm:text-[11px] font-medium truncate max-w-full">
                  {item.label}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
