import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ar from './locales/ar.json'
import en from './locales/en.json'
import fr from './locales/fr.json'
import { DEFAULT_LANGUAGE, isLanguage, isRtl, type Language } from './languages'

const STORAGE_KEY = 'paylens.language'

/** Sets <html lang> and <html dir>. This is what mirrors the whole layout for Arabic. */
export function applyDocumentLanguage(language: Language): void {
  document.documentElement.lang = language
  document.documentElement.dir = isRtl(language) ? 'rtl' : 'ltr'
}

function storedLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (isLanguage(stored)) return stored
  } catch {
    // Storage can be blocked; fall back to the default.
  }
  return DEFAULT_LANGUAGE
}

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, fr: { translation: fr }, ar: { translation: ar } },
  lng: storedLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false },
})

applyDocumentLanguage(i18n.language as Language)

i18n.on('languageChanged', (language) => {
  if (!isLanguage(language)) return
  applyDocumentLanguage(language)
  try {
    window.localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // Ignore: the choice just will not be remembered.
  }
})

export default i18n
