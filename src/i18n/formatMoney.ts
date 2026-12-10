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

/**
 * Formats a dinar amount with exactly 3 decimals in the reader's language:
 * EN 2,161.884, FR 2 161,884, AR 2.161,884.
 *
 * Amounts arrive from the API as decimal strings, so no precision is lost on the way in.
 * The browser only formats; it never calculates money.
 */
export function formatMoney(amount: string | number, language: Language): string {
  // Modern browsers format decimal strings exactly (Intl.NumberFormat v3); the bundled
  // TypeScript types only know about numbers, hence the cast.
  return formatterFor(language).format(amount as number)
}

/** Same as formatMoney with an explicit + for positive amounts, used for differences. */
export function formatSignedMoney(amount: string | number, language: Language): string {
  const text = formatMoney(amount, language)
  return Number(amount) > 0 ? `+${text}` : text
}
