import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Door } from '../components/Door'
import { Field } from '../components/Field'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { ApiError } from '../api'
import { useSession } from '../session/SessionContext'
import { HOME_BY_ROLE } from '../session/types'
import './SignInPage.css'

const DEMO_PEOPLE = ['amira', 'karim', 'leila', 'sami']
const DEMO_PASSWORD = 'password'
const ERROR_BY_CODE: Record<string, string> = {
  INVALID_CREDENTIALS: 'signIn.invalid',
  ACCOUNT_LOCKED: 'signIn.locked',
}

export function SignInPage() {
  const { t } = useTranslation()
  const demo = import.meta.env.DEV
  const { signIn } = useSession()
  const navigate = useNavigate()
  const [username, setUsername] = useState(demo ? 'amira@medina-co.tn' : '')
  const [password, setPassword] = useState(demo ? DEMO_PASSWORD : '')
  const [error, setError] = useState<string>()
  /** What is signing in right now: the form, or the id of a demo person. */
  const [busy, setBusy] = useState<string>()

  async function enter(who: string, name: string, secret: string) {
    if (busy !== undefined) return
    if (!name.trim()) return setError(t('signIn.enterEmail'))
    if (!secret) return setError(t('signIn.enterPassword'))
    setBusy(who)
    setError(undefined)
    try {
      const person = await signIn(name, secret)
      navigate(HOME_BY_ROLE[person.role])
    } catch (e) {
      setError(t(ERROR_BY_CODE[e instanceof ApiError ? e.code : ''] ?? 'signIn.failed'))
      setBusy(undefined)
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    void enter('form', username, password)
  }

  return (
    <main className="signin">
      <Door width={340} height={480} textTop={170}>
        <div className="signin__welcome">{t('signIn.welcomeTo')}</div>
        <div className="signin__brand">{t('brand')}</div>
        <div className="signin__tagline">{t('signIn.tagline')}</div>
      </Door>
      <form className="signin__form" onSubmit={submit} noValidate>
        <div className="signin__language">
          <LanguageSwitch roomy />
        </div>
        <h1 className="signin__title">{t('signIn.title')}</h1>
        <div className="stack">
          <Field
            id="email"
            label={t('signIn.email')}
            type="email"
            dir="ltr"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          <Field
            id="password"
            label={t('signIn.password')}
            type="password"
            dir="ltr"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        {error && (
          <p className="signin__error" role="alert">
            {error}
          </p>
        )}
        <div className="signin__actions">
          <Button type="submit" disabled={busy !== undefined}>
            {t(busy === 'form' ? 'signIn.busy' : 'signIn.submit')}
          </Button>
        </div>
        {demo && (
          <div className="signin__demo">
            {t('signIn.demo')}{' '}
            {DEMO_PEOPLE.map((id, index) => (
              <span key={id}>
                {index > 0 && ' · '}
                <button
                  type="button"
                  className="signin__demo-link"
                  disabled={busy !== undefined}
                  onClick={() => void enter(id, `${id}@medina-co.tn`, DEMO_PASSWORD)}
                >
                  {t(busy === id ? 'signIn.busy' : `signIn.people.${id}`)}
                </button>
              </span>
            ))}
          </div>
        )}
      </form>
    </main>
  )
}
