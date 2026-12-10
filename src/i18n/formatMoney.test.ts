import { formatMoney, formatSignedMoney } from './formatMoney'

const NARROW_NBSP = ' '

describe('formatMoney', () => {
  it('formats English with a comma for thousands and a dot for decimals', () => {
    expect(formatMoney('2161.884', 'en')).toBe('2,161.884')
    expect(formatMoney('11433.391', 'en')).toBe('11,433.391')
  })

  it('formats French with a space for thousands and a comma for decimals', () => {
    expect(formatMoney('2161.884', 'fr')).toBe(`2${NARROW_NBSP}161,884`)
  })

  it('formats Arabic the Tunisian way (ar-TN)', () => {
    expect(formatMoney('2161.884', 'ar')).toBe('2.161,884')
  })

  it('always shows exactly 3 decimals', () => {
    expect(formatMoney('0', 'en')).toBe('0.000')
    expect(formatMoney(1850, 'en')).toBe('1,850.000')
    expect(formatMoney('290.4', 'fr')).toBe('290,400')
    expect(formatMoney('1700', 'ar')).toBe('1.700,000')
  })

  it('does not lose millimes on large amounts passed as strings', () => {
    expect(formatMoney('123456789.123', 'en')).toBe('123,456,789.123')
  })

  it('keeps the minus sign on negative amounts', () => {
    expect(formatMoney('-124.256', 'en')).toBe('-124.256')
    expect(formatMoney('-124.256', 'fr')).toBe('-124,256')
  })

  it('adds a plus sign only to positive differences', () => {
    expect(formatSignedMoney('124.256', 'en')).toBe('+124.256')
    expect(formatSignedMoney('124.256', 'fr')).toBe('+124,256')
    expect(formatSignedMoney('-5', 'en')).toBe('-5.000')
    expect(formatSignedMoney('0', 'en')).toBe('0.000')
  })
})
