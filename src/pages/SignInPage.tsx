import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Door } from '../components/Door'
import { Field } from '../components/Field'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { HOME_BY_ROLE, PEOPLE, type Person } from '../fixtures/people'
import { useSession } from '../session/SessionContext'
import './SignInPage.css'

/**
 * Phase 0 sign-in: no password is checked. The email picks one of four demo people and the
 * role is kept in memory. Real sign-in is US-01 in Phase 1.
 */
export function SignInPage() {
  const { t } = useTranslation()
  const { signIn } = useSession()
  const navigate = useNavigate()
  const [email, setEmail] = useState('amira@medina-co.tn')
  const [unknown, setUnknown] = useState(false)

  function enter(person: Person) {
    signIn(person)
    navigate(HOME_BY_ROLE[person.role])
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const person = PEOPLE.find((p) => p.email === email.trim().toLowerCase())
    if (person) enter(person)
    else setUnknown(true)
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
            value={email}
            error={unknown ? t('signIn.unknown') : undefined}
            onChange={(event) => {
              setEmail(event.target.value)
              setUnknown(false)
            }}
          />
          <Field
            id="password"
            label={t('signIn.password')}
            type="password"
            dir="ltr"
            autoComplete="current-password"
            defaultValue="password"
          />
        </div>
        <div className="signin__actions">
          <Button type="submit">{t('signIn.submit')}</Button>
        </div>
        <div className="signin__demo">
          {t('signIn.demo')}{' '}
          {PEOPLE.map((person, index) => (
            <span key={person.id}>
              {index > 0 && ' · '}
              <button type="button" className="signin__demo-link" onClick={() => enter(person)}>
                {t(`signIn.people.${person.id}`)}
              </button>
            </span>
          ))}
        </div>
      </form>
    </main>
  )
}
