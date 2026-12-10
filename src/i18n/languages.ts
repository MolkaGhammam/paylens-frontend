export const LANGUAGES = ['en', 'fr', 'ar'] as const
export type Language = (typeof LANGUAGES)[number]

export const DEFAULT_LANGUAGE: Language = 'en'

export function isRtl(language: Language): boolean {
  return language === 'ar'
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value)
}

export const NUMBER_LOCALE: Record<Language, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  ar: 'ar-TN',
}
