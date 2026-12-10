import { NUMBER_LOCALE, type Language } from './languages'

export function formatRate(rate: string, language: Language): string {
  return new Intl.NumberFormat(NUMBER_LOCALE[language], { maximumFractionDigits: 2 }).format(
    rate as unknown as number,
  )
}
