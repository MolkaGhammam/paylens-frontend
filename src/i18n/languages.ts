export const LANGUAGES = ['en', 'fr', 'ar'] as const
export type Language = (typeof LANGUAGES)[number]

export const DEFAULT_LANGUAGE: Language = 'en'

/** Arabic is the only right-to-left language. */
export function isRtl(language: Language): boolean {
  return language === 'ar'
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value)
}

/** The BCP 47 locale used for number formatting. Arabic follows Tunisia (ar-TN). */
export const NUMBER_LOCALE: Record<Language, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  ar: 'ar-TN',
}
