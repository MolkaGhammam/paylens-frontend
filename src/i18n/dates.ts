import type { TFunction } from 'i18next'

export interface PeriodParts {
  year: number
  month: number
}

export function parsePeriod(period: string): PeriodParts | null {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(period)
  return match ? { year: Number(match[1]), month: Number(match[2]) } : null
}

/** The month `months` away from period, as YYYY-MM. */
export function shiftPeriod(period: string, months: number): string {
  const { year, month } = parsePeriod(period)!
  const index = year * 12 + month - 1 + months
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function monthName(t: TFunction, month: number): string {
  return t(`month.long.${month}`)
}

export function periodLabel(t: TFunction, period: string): string {
  const parts = parsePeriod(period)
  if (!parts) return period
  return `${capitalize(monthName(t, parts.month))} ${parts.year}`
}

interface DateParts {
  day: number
  month: number
  year: number
  time: string
}

/** Reads an ISO date or date-time without any time zone conversion: the data is already local. */
function partsOf(iso: string): DateParts {
  const [date, clock = ''] = iso.split('T')
  const [year, month, day] = date.split('-').map(Number)
  return { year, month, day, time: clock.slice(0, 5) }
}

export function formatFullDate(t: TFunction, iso: string, long = false): string {
  const p = partsOf(iso)
  return t('date.full', { day: p.day, month: t(`month.${long ? 'long' : 'short'}.${p.month}`), year: p.year })
}

export function formatDayMonth(t: TFunction, iso: string): string {
  const p = partsOf(iso)
  return t('date.dayMonth', { day: p.day, month: t(`month.short.${p.month}`) })
}

export function formatDayMonthTime(t: TFunction, iso: string): string {
  const p = partsOf(iso)
  return t('date.dayMonthTime', { day: p.day, month: t(`month.short.${p.month}`), time: p.time })
}

export function formatDayLongMonth(t: TFunction, iso: string): string {
  const p = partsOf(iso)
  return t('date.dayMonth', { day: p.day, month: t(`month.long.${p.month}`) })
}

/** The company works in Tunisia: an instant from the API is shown in Tunis time, as YYYY-MM-DDTHH:MM. */
export function localTime(instant: string): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Tunis',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(instant))
      .map((part) => [part.type, part.value]),
  )
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`
}
