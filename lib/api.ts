const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  ''

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type ApiResponse<T> = T & {
  message?: string
  error?: string
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

export function hasAuthToken(): boolean {
  return Boolean(getAuthToken())
}

async function request<T>(path: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const token = getAuthToken()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: API_BASE_URL ? 'include' : 'same-origin',
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new ApiError(data?.error || data?.message || 'API request failed', response.status)
  }

  return data
}

export type RegisterPayload = {
  email?: string
  password?: string
  name: string
  age: number
  weight: number
  lastPeriodDate: string
}

export type LoginPayload = {
  email: string
  password?: string
}

export type LogPayload = {
  date: string
  flowIntensity: 'light' | 'medium' | 'heavy'
  symptoms: string[]
  mood: string
  notes: string
  selfCare: string[]
}

export type UserProfile = {
  id: string
  name: string
  email: string | null
  avatar: string
  age: number
  weight: number
  cycleLength: number
  periodLength: number
  lastPeriodDate: string
  isGuest: boolean
  preferences: {
    theme: string
    language: string
    notifications: Record<string, boolean | string>
    privacy: Record<string, boolean>
  }
}

export type CycleLogEntry = {
  _id: string
  date: string
  flowIntensity: 'light' | 'medium' | 'heavy'
  symptoms: string[]
  mood: string
  notes: string
  selfCare: string[]
}

export type StoredUserSummary = {
  id: string
  name: string
  email: string | null
  avatar: string
  isGuest: boolean
}

const LOCAL_LOGS_KEY = 'rakt_rahasya_logs'
const LOCAL_PROFILE_KEY = 'rakt_rahasya_profile'

export function getStoredLogs(): CycleLogEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LOCAL_LOGS_KEY)
    return raw ? (JSON.parse(raw) as CycleLogEntry[]) : []
  } catch {
    return []
  }
}

export function saveStoredLog(payload: LogPayload): CycleLogEntry {
  const existing = getStoredLogs()
  const entry: CycleLogEntry = {
    _id: `local-${Date.now()}`,
    ...payload,
  }
  const dayPrefix = payload.date.slice(0, 10)
  const filtered = existing.filter((item) => item.date.slice(0, 10) !== dayPrefix)
  const next = [entry, ...filtered].sort((a, b) => b.date.localeCompare(a.date))
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_LOGS_KEY, JSON.stringify(next))
  }
  return entry
}

export function getStoredProfile(): Partial<UserProfile> | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(LOCAL_PROFILE_KEY)
    return raw ? (JSON.parse(raw) as Partial<UserProfile>) : null
  } catch {
    return null
  }
}

export function saveStoredProfile(updates: Partial<UserProfile>): void {
  if (typeof window === 'undefined') return
  const current = getStoredProfile() || {}
  localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify({ ...current, ...updates }))
}

export async function getProfile() {
  return request<UserProfile>('/api/user/profile')
}

export async function updateProfile(updates: Partial<UserProfile>) {
  return request<{ message: string; user: UserProfile }>('/api/user/profile', {
    method: 'PUT',
    body: JSON.stringify(updates),
  })
}

export async function fetchCycleLogs(startDate?: string, endDate?: string) {
  const params = new URLSearchParams()
  if (startDate) params.append('startDate', startDate)
  if (endDate) params.append('endDate', endDate)

  const path = `/api/cycle-logs${params.toString() ? `?${params.toString()}` : ''}`
  return request<CycleLogEntry[]>(path)
}

export async function registerUser(payload: RegisterPayload) {
  return request<{
    token: string
    user: StoredUserSummary
  }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function loginUser(payload: LoginPayload) {
  return request<{
    token: string
    user: StoredUserSummary
  }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function saveCycleLog(payload: LogPayload) {
  return request<{ message: string }>('/api/cycle-logs', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function checkBackendHealth() {
  return request<{ status: string; message: string; database?: string }>('/api/health')
}

export async function syncOrSaveCycleLog(payload: LogPayload): Promise<{ synced: boolean }> {
  saveStoredLog(payload)
  if (!hasAuthToken()) {
    return { synced: false }
  }
  await saveCycleLog(payload)
  return { synced: true }
}
