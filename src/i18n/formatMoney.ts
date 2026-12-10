import { NUMBER_LOCALE, type Language } from './languages'

const formatters = new Map<Language, Intl.NumberFormat>()

function formatterFor(language: Language): Intl.NumberFormat {
  let formatter = formatters.get(language)
  if (!formatter) {
    formatter = new Intl.NumberFormat(NUMBER_LOCALE[language], {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    })
    formatters.set(language, formatter)
  }
  return formatter
}

/** Always 3 decimals: EN 2,161.884, FR 2 161,884, AR 2.161,884. Formats only, never calculates. */
export function formatMoney(amount: string | number, language: Language): string {
  // Modern browsers format decimal strings exactly (Intl.NumberFormat v3); the bundled
  // TypeScript types only know about numbers, hence the cast.
  return formatterFor(language).format(amount as number)
}

export function formatSignedMoney(amount: string | number, language: Language): string {
  const text = formatMoney(amount, language)
  return Number(amount) > 0 ? `+${text}` : text
}
