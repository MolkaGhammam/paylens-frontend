import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { AppShell } from '../components/AppShell'
import { StatusPill, type PillTone } from '../components/StatusPill'
import { USERS, USERS_SHOWN_FIRST, type UserRole } from '../fixtures/admin'
import './AdminUsersPage.css'

const TONE: Record<UserRole, PillTone> = {
  ADMIN: 'admin',
  PAYROLL: 'strong',
  HR: 'ready',
  EMPLOYEE: 'neutral',
}

/** Users and their one role each. Read-only in Phase 0; inviting and changing roles is a later phase. */
export function AdminUsersPage() {
  const { t } = useTranslation()
  const [all, setAll] = useState(false)
  const shown = all ? USERS : USERS.slice(0, USERS_SHOWN_FIRST)
  const hidden = USERS.length - shown.length

  return (
    <AppShell>
      <div className="column">
        <h1 className="page-title users__title">
          <Trans i18nKey="users.title" values={{ count: USERS.length }} components={{ strong: <strong /> }} />
        </h1>
        <div className="card">
          {shown.map((user) => (
            <div key={user.email} className="row">
              <span className="users__who">
                {user.name}
                <span className="users__email" dir="ltr">
                  {user.email}
                </span>
              </span>
              <StatusPill tone={TONE[user.role]}>{t(`users.role.${user.role}`)}</StatusPill>
            </div>
          ))}
          {hidden > 0 && (
            <div className="users__more">
              <button type="button" className="users__more-button" onClick={() => setAll(true)}>
                {t('users.showMore', { count: hidden })}
              </button>
            </div>
          )}
        </div>
        <p className="users__note">{t('users.note')}</p>
      </div>
    </AppShell>
  )
}
