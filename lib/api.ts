import type { CycleMetrics } from '@/lib/cycle'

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

const TOKEN_KEY = 'token'
const USER_KEY = 'user'
const LOCAL_LOGS_KEY = 'rakt_rahasya_logs'
const LOCAL_PROFILE_KEY = 'rakt_rahasya_profile'

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY)
}

export function hasAuthToken(): boolean {
  return Boolean(getAuthToken())
}

export function getStoredUser(): StoredUserSummary | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as StoredUserSummary) : null
  } catch {
    return null
  }
}

export function clearLocalCache(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(LOCAL_LOGS_KEY)
  localStorage.removeItem(LOCAL_PROFILE_KEY)
}

export function setAuthSession(token: string, user: StoredUserSummary): void {
  if (typeof window === 'undefined') return
  // Clear any prior user/guest cached state before starting a new session.
  clearLocalCache()
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  clearLocalCache()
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
    if (response.status === 401 && token && !path.startsWith('/api/auth/')) {
      clearAuthSession()
    }
    throw new ApiError(data?.error || data?.message || 'Request failed', response.status)
  }

  return data
}

export type RegisterPayload = {
  email: string
  password: string
  name: string
  age: number
  weight: number
  cycleLength?: number
  periodLength?: number
  lastPeriodDate: string
}

export type LoginPayload = {
  email: string
  password: string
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
    notifications: {
      periodReminder: boolean
      ovulationReminder: boolean
      waterReminder: boolean
      selfCareReminder: boolean
      productRefillReminder: boolean
      reminderTime: string
    }
    privacy: {
      dataSharing: boolean
      anonymousMode: boolean
      locationSharing: boolean
    }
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

export type InsightsResponse = {
  totalLogs: number
  metrics: CycleMetrics | null
  confidence: number
  cycleSeries: Array<{ day: string; flow: number; mood: number; symptoms: number }>
  moodFrequency: Array<{ mood: string; count: number }>
  symptomBreakdown: Array<{ symptom: string; count: number; frequency: number }>
  observations: Array<{ title: string; description: string; tag: string }>
  recentLogs: CycleLogEntry[]
}

export type CommunityPostItem = {
  id: string
  title: string
  content: string
  category: 'questions' | 'tips' | 'support'
  author: string
  isAnonymous: boolean
  isMine: boolean
  likes: number
  likedByMe: boolean
  comments: number
  tags: string[]
  createdAt: string
}

export type ReminderItem = {
  id: string
  type: 'period' | 'ovulation' | 'water' | 'self_care' | 'custom'
  title: string
  message: string
  time: string
  frequency: 'Daily' | 'Weekly' | 'Monthly'
  isActive: boolean
  nextTrigger: string
}

export function getStoredLogs(): CycleLogEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LOCAL_LOGS_KEY)
    return raw ? (JSON.parse(raw) as CycleLogEntry[]) : []
  } catch {
    return []
  }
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

export async function getProfile() {
  return request<UserProfile>('/api/user/profile')
}

export async function updateProfile(updates: Record<string, unknown>) {
  return request<{ message: string; user: UserProfile }>('/api/user/profile', {
    method: 'PUT',
    body: JSON.stringify(updates),
  })
}

export async function deleteAccount() {
  return request<{ message: string }>('/api/user/profile', {
    method: 'DELETE',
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
  return request<{ message: string; log: CycleLogEntry }>('/api/cycle-logs', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function deleteCycleLog(id: string) {
  return request<{ message: string }>(`/api/cycle-logs?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export async function fetchInsights() {
  return request<InsightsResponse>('/api/insights')
}

export async function fetchCommunityPosts(category?: string) {
  const qs = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : ''
  return request<CommunityPostItem[]>(`/api/community/posts${qs}`)
}

export async function createCommunityPost(payload: {
  title: string
  content: string
  category: 'questions' | 'tips' | 'support'
  isAnonymous: boolean
  tags?: string[]
}) {
  return request<{ message: string; post: CommunityPostItem }>('/api/community/posts', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function toggleCommunityPostLike(postId: string) {
  return request<{ post: CommunityPostItem }>('/api/community/posts', {
    method: 'PATCH',
    body: JSON.stringify({ postId }),
  })
}

export async function deleteCommunityPost(id: string) {
  return request<{ message: string }>(`/api/community/posts?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export async function fetchReminders() {
  return request<ReminderItem[]>('/api/reminders')
}

export async function createReminder(payload: {
  type: 'period' | 'ovulation' | 'water' | 'self_care' | 'custom'
  title: string
  message?: string
  time: string
  frequency?: 'Daily' | 'Weekly' | 'Monthly'
  nextTrigger?: string
}) {
  return request<{ reminder: ReminderItem }>('/api/reminders', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateReminder(payload: {
  id: string
  isActive?: boolean
  title?: string
  time?: string
}) {
  return request<{ reminder: ReminderItem }>('/api/reminders', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function deleteReminder(id: string) {
  return request<{ message: string }>(`/api/reminders?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export async function checkBackendHealth() {
  return request<{ status: string; message: string; database?: string }>('/api/health')
}
