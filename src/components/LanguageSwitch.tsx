import { useTranslation } from 'react-i18next'
import { LANGUAGES, type Language } from '../i18n/languages'
import { useLanguage } from '../i18n/useLanguage'
import './LanguageSwitch.css'

const SHORT_LABEL: Record<Language, string> = { en: 'EN', fr: 'FR', ar: 'ع' }

export function LanguageSwitch({ roomy = false }: { roomy?: boolean }) {
  const { t, i18n } = useTranslation()
  const current = useLanguage()

  return (
    <div
      className={roomy ? 'language-switch language-switch--roomy' : 'language-switch'}
      role="group"
      aria-label={t('language.label')}
    >
      {LANGUAGES.map((language) => (
        <button
          key={language}
          type="button"
          className="language-switch__option"
          lang={language}
          aria-label={t(`language.${language}`)}
          aria-pressed={language === current}
          onClick={() => void i18n.changeLanguage(language)}
        >
          {SHORT_LABEL[language]}
        </button>
      ))}
    </div>
  )
}
