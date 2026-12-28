'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  subMonths,
} from 'date-fns'

interface CycleCalendarProps {
  currentDate: Date
  cycleData: {
    currentDay: number
    cycleLength: number
    periodLength: number
    nextPeriod: number
    phase: 'menstrual' | 'follicular' | 'ovulation' | 'luteal'
    lastPeriodDate?: string
  }
  compact?: boolean
  onDateSelect?: (date: Date) => void
}

export default function CycleCalendar({
  currentDate,
  cycleData,
  compact = false,
  onDateSelect,
}: CycleCalendarProps) {
  const [selectedDate, setSelectedDate] = useState(currentDate)
  const [currentMonth, setCurrentMonth] = useState(currentDate)

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const anchorDate = cycleData.lastPeriodDate ? new Date(cycleData.lastPeriodDate) : new Date('2024-01-01')

  const getCycleDay = (date: Date) => {
    const raw = Math.floor((date.getTime() - anchorDate.getTime()) / (1000 * 60 * 60 * 24))
    const mod = ((raw % cycleData.cycleLength) + cycleData.cycleLength) % cycleData.cycleLength
    return mod + 1
  }

  const getDayType = (date: Date) => {
    const cycleDay = getCycleDay(date)
    const ovDay = Math.floor(cycleData.cycleLength / 2)

    if (cycleDay <= cycleData.periodLength) return 'period'
    if (cycleDay === ovDay) return 'ovulation'
    if (cycleDay > ovDay - 3 && cycleDay < ovDay + 3) return 'fertile'
    return 'normal'
  }

  const handleDateClick = (date: Date) => {
    setSelectedDate(date)
    onDateSelect?.(date)
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth((prev) => (direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1)))
  }

  if (compact) {
    return (
      <div className="space-y-2.5">
        <div className="grid grid-cols-7 gap-1 text-center">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
            <div key={index} className="text-[11px] font-mono text-[var(--ink-muted)] py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {monthDays.slice(0, 14).map((date) => {
            const dayType = getDayType(date)
            const isSelected = isSameDay(date, selectedDate)
            const isToday = isSameDay(date, currentDate)

            return (
              <button
                key={date.toISOString()}
                type="button"
                onClick={() => handleDateClick(date)}
                className={`cycle-day mx-auto ${dayType !== 'normal' ? dayType : ''} ${
                  isSelected ? 'active' : ''
                } ${isToday && !isSelected ? 'ring-1 ring-[color:var(--hairline-strong)]' : ''}`}
              >
                {format(date, 'd')}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigateMonth('prev')}
          aria-label="Previous month"
          className="p-2 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <h3 className="text-base font-medium text-[var(--ink-primary)]">
          {format(currentMonth, 'MMMM yyyy')}
        </h3>

        <button
          type="button"
          onClick={() => navigateMonth('next')}
          aria-label="Next month"
          className="p-2 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150"
        >
          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="space-y-2">
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-xs font-mono text-[var(--ink-muted)] py-1.5">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {monthDays.map((date) => {
            const dayType = getDayType(date)
            const isSelected = isSameDay(date, selectedDate)
            const isToday = isSameDay(date, currentDate)
            const isCurrentMonth = isSameMonth(date, currentMonth)

            return (
              <button
                key={date.toISOString()}
                type="button"
                onClick={() => handleDateClick(date)}
                disabled={!isCurrentMonth}
                className={`cycle-day mx-auto ${dayType !== 'normal' ? dayType : ''} ${
                  isSelected ? 'active' : ''
                } ${isToday && !isSelected ? 'ring-1 ring-[color:var(--hairline-strong)]' : ''} ${
                  !isCurrentMonth ? 'opacity-30' : ''
                }`}
              >
                {format(date, 'd')}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-5 pt-2 border-t border-[color:var(--hairline)] text-xs text-[var(--ink-secondary)]">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
          <span>Period</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#d99b43]" />
          <span>Ovulation</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--positive)' }} />
          <span>Fertile window</span>
        </div>
      </div>
    </div>
  )
}
