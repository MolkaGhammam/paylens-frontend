import i18n from './index'
import {
  formatDayMonth,
  formatDayMonthTime,
  formatFullDate,
  localTime,
  parsePeriod,
  periodLabel,
} from './dates'

describe('dates', () => {
  it('parses a pay period like the backend does', () => {
    expect(parsePeriod('2026-12')).toEqual({ year: 2026, month: 12 })
    expect(parsePeriod('2026-13')).toBeNull()
    expect(parsePeriod('December')).toBeNull()
  })

  it('writes the period in each language', async () => {
    expect(periodLabel(i18n.t, '2026-11')).toBe('November 2026')
    await i18n.changeLanguage('fr')
    expect(periodLabel(i18n.t, '2026-11')).toBe('Novembre 2026')
    await i18n.changeLanguage('ar')
    expect(periodLabel(i18n.t, '2026-11')).toBe('نوفمبر 2026')
  })

  it('writes dates and times without shifting them', async () => {
    expect(formatFullDate(i18n.t, '2026-12-30')).toBe('30 Dec 2026')
    expect(formatDayMonth(i18n.t, '2026-11-27')).toBe('27 Nov')
    expect(formatDayMonthTime(i18n.t, '2026-11-27T10:20:00')).toBe('27 Nov, 10:20')
    await i18n.changeLanguage('fr')
    expect(formatDayMonthTime(i18n.t, '2026-11-27T10:20:00')).toBe('27 nov., 10:20')
  })

  it('shows an instant from the API in Tunis time, even across midnight', () => {
    expect(localTime('2026-12-30T14:20:00Z')).toBe('2026-12-30T15:20')
    expect(localTime('2026-12-31T23:30:00Z')).toBe('2027-01-01T00:30')
  })
})
