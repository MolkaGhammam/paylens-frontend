import { useTranslation } from 'react-i18next'
import './ErrorLine.css'

/** One short line for an API error code, in the user's language. */
export function ErrorLine({ code }: { code: string }) {
  const { t } = useTranslation()
  return (
    <p className="error-line" role="alert">
      {t(`errors.${code}`, { defaultValue: t('errors.UNKNOWN') })}
    </p>
  )
}
