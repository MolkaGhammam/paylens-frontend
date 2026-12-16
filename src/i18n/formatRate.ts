import { NUMBER_LOCALE, type Language } from './languages'

export function formatRate(rate: string, language: Language): string {
  return new Intl.NumberFormat(NUMBER_LOCALE[language], { maximumFractionDigits: 2 }).format(
    rate as unknown as number,
  )
}

/** "0.096800" to "9.68": moves the decimal point two places in the text, no float involved. */
export function fractionToPercent(fraction: string): string {
  const [whole, decimals = ''] = fraction.split('.')
  const digits = whole + decimals.padEnd(2, '0')
  const point = whole.length + 2
  const before = digits.slice(0, point).replace(/^0+(?=\d)/, '')
  const after = digits.slice(point).replace(/0+$/, '')
  return after ? `${before}.${after}` : before
}

/** Hours and days show up to 2 decimals, like rates. */
export const formatQuantity = formatRate
