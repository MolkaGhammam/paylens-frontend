import type { TFunction } from 'i18next'

export interface PeriodParts {
  year: number
  month: number
}

/** "2026-11" becomes { year: 2026, month: 11 }. Matches the backend PayPeriod format. */
export function parsePeriod(period: string): PeriodParts | null {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(period)
  return match ? { year: Number(match[1]), month: Number(match[2]) } : null
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** The month on its own, as in a sentence: "novembre". */
export function monthName(t: TFunction, month: number): string {
  return t(`month.long.${month}`)
}

/** "November 2026", "Novembre 2026", "نوفمبر 2026". */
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

/** "30 Dec 2026", or "30 December 2026" with long = true. */
export function formatFullDate(t: TFunction, iso: string, long = false): string {
  const p = partsOf(iso)
  return t('date.full', { day: p.day, month: t(`month.${long ? 'long' : 'short'}.${p.month}`), year: p.year })
}

/** "27 Nov". */
export function formatDayMonth(t: TFunction, iso: string): string {
  const p = partsOf(iso)
  return t('date.dayMonth', { day: p.day, month: t(`month.short.${p.month}`) })
}

/** "27 Nov, 10:20". */
export function formatDayMonthTime(t: TFunction, iso: string): string {
  const p = partsOf(iso)
  return t('date.dayMonthTime', { day: p.day, month: t(`month.short.${p.month}`), time: p.time })
}

/** "1 November", "30 novembre": day and full month name. */
export function formatDayLongMonth(t: TFunction, iso: string): string {
  const p = partsOf(iso)
  return t('date.dayMonth', { day: p.day, month: t(`month.long.${p.month}`) })
}
