import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router-dom'
import { type Role } from '../fixtures/people'
import { useLanguage } from '../i18n/useLanguage'
import { useSession } from '../session/SessionContext'
import { LanguageSwitch } from './LanguageSwitch'
import './Header.css'

interface NavItem {
  to: string
  labelKey: string
}

const NAV: Record<Role, NavItem[]> = {
  EMPLOYEE: [
    { to: '/me', labelKey: 'nav.myPayslips' },
    { to: '/me/details', labelKey: 'nav.myDetails' },
  ],
  HR: [{ to: '/hr/employees', labelKey: 'nav.employees' }],
  PAYROLL: [
    { to: '/payroll/runs', labelKey: 'nav.runs' },
    { to: '/payroll/runs/2026-11/history', labelKey: 'nav.history' },
    { to: '/payroll/rules', labelKey: 'nav.rules' },
  ],
  ADMIN: [
    { to: '/admin/users', labelKey: 'nav.users' },
    { to: '/admin/company', labelKey: 'nav.company' },
  ],
}

/** Top bar: brand, the person's navigation, language switch, who is signed in. */
export function Header({ publicActions }: { publicActions?: ReactNode }) {
  const { t } = useTranslation()
  const language = useLanguage()
  const { person, signOut } = useSession()

  return (
    <header className="header">
      <div className={person ? 'header__brand' : 'header__brand header__brand--grow'}>{t('brand')}</div>
      {person && (
        <nav className="header__nav" aria-label={t('nav.label')}>
          {NAV[person.role].map((item) => (
            <NavLink key={item.to} to={item.to} end className="header__link">
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>
      )}
      <LanguageSwitch />
      {person ? (
        <div className="header__user">
          {language === 'ar' ? person.fullNameAr : person.fullName} ·{' '}
          <Link to="/sign-in" className="header__signout" onClick={signOut}>
            {t('nav.signOut')}
          </Link>
        </div>
      ) : (
        publicActions
      )}
    </header>
  )
}
