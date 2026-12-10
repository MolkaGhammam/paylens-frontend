import { NUMBER_LOCALE, type Language } from './languages'

/** A percentage rate with up to 2 decimals: 9.68 becomes "9.68" in English and "9,68" in French. */
export function formatRate(rate: string, language: Language): string {
  return new Intl.NumberFormat(NUMBER_LOCALE[language], { maximumFractionDigits: 2 }).format(rate as unknown as number)
}
