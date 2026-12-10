import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { formatMoney } from '../i18n/formatMoney'
import { useLanguage } from '../i18n/useLanguage'
import './HelloPage.css'

/** What GET /api/hello returns. Codes, not sentences. */
interface HelloResponse {
  companyName: string
  currency: string
  defaultLanguage: string
  messageCode: string
}

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; hello: HelloResponse }

/** Phase 0 check: browser, API and PostgreSQL are connected, in all three languages. */
export function HelloPage() {
  const { t } = useTranslation()
  const language = useLanguage()
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/hello', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status))
        return response.json() as Promise<HelloResponse>
      })
      .then((hello) => setState({ status: 'ready', hello }))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setState({ status: 'error' })
      })
    return () => controller.abort()
  }, [])

  return (
    <div className="hello">
      <header className="hello__header">
        <span className="hello__brand">{t('brand')}</span>
        <LanguageSwitch />
      </header>
      <main className="hello__main">
        {state.status === 'loading' && <p role="status">{t('hello.loading')}</p>}
        {state.status === 'error' && <p role="alert">{t('hello.error')}</p>}
        {state.status === 'ready' && (
          <>
            <h1 className="hello__title">{t('hello.title', { company: state.hello.companyName })}</h1>
            <p className="hello__line">{t(`api.${state.hello.messageCode}`)}</p>
            <p className="hello__line hello__muted">{t('hello.source')}</p>
            <p className="hello__amount">
              <span className="hello__muted">{t('hello.amountLabel')}</span>{' '}
              <span className="hello__number">{formatMoney('2161.884', language)}</span> {t('currency')}
            </p>
          </>
        )}
      </main>
    </div>
  )
}
