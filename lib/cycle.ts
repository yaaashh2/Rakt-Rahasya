export type CyclePhaseId = 'menstrual' | 'follicular' | 'ovulation' | 'luteal'

export interface CycleMetrics {
  cycleDay: number
  cycleLength: number
  periodLength: number
  nextPeriod: number
  ovulationDay: number
  phase: CyclePhaseId
  phaseLabel: string
  nextPeriodDate: string
  ovulationDate: string
  fertileStartDate: string
  fertileEndDate: string
}

const MS_PER_DAY = 1000 * 60 * 60 * 24

function toUtcDayMs(input: string | Date): number | null {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) return null
    return Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate())
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(input.trim())
  if (match) {
    const year = Number(match[1])
    const month = Number(match[2]) - 1
    const day = Number(match[3])
    return Date.UTC(year, month, day)
  }
  const parsed = new Date(input)
  if (Number.isNaN(parsed.getTime())) return null
  return Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
}

export function todayLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addUtcDaysIso(utcDayMs: number, days: number): string {
  return new Date(utcDayMs + days * MS_PER_DAY).toISOString().slice(0, 10)
}

export function getCycleDayForDate(
  lastPeriodDate: string | Date,
  cycleLength: number,
  targetDate: string | Date
): number | null {
  const anchorMs = toUtcDayMs(lastPeriodDate)
  const targetMs = toUtcDayMs(targetDate)
  if (anchorMs === null || targetMs === null) return null

  const safeLength = Math.max(20, Math.min(45, Math.round(cycleLength || 28)))
  const diffDays = Math.floor((targetMs - anchorMs) / MS_PER_DAY)
  const wrapped = ((diffDays % safeLength) + safeLength) % safeLength
  return wrapped + 1
}

export function calculateCycleMetrics(
  lastPeriodDate: string | Date,
  cycleLength: number = 28,
  periodLength: number = 5,
  referenceDate: Date = new Date()
): CycleMetrics | null {
  const anchorMs = toUtcDayMs(lastPeriodDate)
  if (anchorMs === null) return null

  const refMs = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  )

  const safeLength = Math.max(20, Math.min(45, Math.round(cycleLength || 28)))
  const safePeriodLength = Math.max(1, Math.min(12, Math.round(periodLength || 5)))
  const ovulationDay = Math.max(safePeriodLength + 1, safeLength - 14)

  const diffDays = Math.max(0, Math.floor((refMs - anchorMs) / MS_PER_DAY))
  const completedCycles = Math.floor(diffDays / safeLength)
  const currentCycleStartMs = anchorMs + completedCycles * safeLength * MS_PER_DAY
  const cycleDay = (diffDays % safeLength) + 1
  const nextPeriod = Math.max(1, safeLength - cycleDay + 1)

  let phase: CyclePhaseId = 'luteal'
  let phaseLabel = 'Luteal phase'

  if (cycleDay <= safePeriodLength) {
    phase = 'menstrual'
    phaseLabel = 'Menstrual phase'
  } else if (cycleDay >= ovulationDay - 1 && cycleDay <= ovulationDay + 1) {
    phase = 'ovulation'
    phaseLabel = 'Ovulation window'
  } else if (cycleDay < ovulationDay - 1) {
    phase = 'follicular'
    phaseLabel = 'Follicular phase'
  }

  return {
    cycleDay,
    cycleLength: safeLength,
    periodLength: safePeriodLength,
    nextPeriod,
    ovulationDay,
    phase,
    phaseLabel,
    nextPeriodDate: addUtcDaysIso(currentCycleStartMs, safeLength),
    ovulationDate: addUtcDaysIso(currentCycleStartMs, ovulationDay - 1),
    fertileStartDate: addUtcDaysIso(currentCycleStartMs, Math.max(0, ovulationDay - 4)),
    fertileEndDate: addUtcDaysIso(currentCycleStartMs, ovulationDay + 1),
  }
}

export function formatIsoDateShort(isoDate: string): string {
  const date = new Date(`${isoDate.slice(0, 10)}T12:00:00Z`)
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
  })
}

export function formatIsoDateMedium(isoDate: string): string {
  const date = new Date(`${isoDate.slice(0, 10)}T12:00:00Z`)
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
