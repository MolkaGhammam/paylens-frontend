import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { MoneyAmount } from '../components/MoneyAmount'
import { StatusPill, type PillTone } from '../components/StatusPill'
import { EMPLOYEES, readiness, type ReadinessCode } from '../fixtures/employees'
import { formatFullDate } from '../i18n/dates'
import './HrEmployeesPage.css'

const TONE: Record<ReadinessCode, PillTone> = {
  READY: 'ready',
  FAMILY_MISSING: 'attention',
  STARTS_LATER: 'neutral',
}

/** US-02: every employee, and what blocks the December run. */
export function HrEmployeesPage() {
  const { t } = useTranslation()
  const toFix = EMPLOYEES.filter((employee) => readiness(employee) === 'FAMILY_MISSING')

  return (
    <AppShell>
      <div className="column">
        <div className="hr__title-bar">
          <h1 className="page-title">
            <Trans i18nKey="hr.count" values={{ count: EMPLOYEES.length }} components={{ strong: <strong /> }} />
          </h1>
          <Button to="/hr/employees/new">{t('hr.add')}</Button>
        </div>
        {toFix.length > 0 && (
          <Link to={`/hr/employees/${toFix[0].number}`} className="hr__alert">
            <span>
              <Trans
                i18nKey="hr.toFix"
                values={{ count: toFix.length, name: toFix[0].fullName }}
                components={{ strong: <strong /> }}
              />
            </span>
            <span className="hr__alert-action">{t('hr.fixIt')}</span>
          </Link>
        )}
        <div className="card">
          {EMPLOYEES.map((employee) => {
            const status = readiness(employee)
            return (
              <Link key={employee.number} to={`/hr/employees/${employee.number}`} className="row">
                <span className="hr__number">{employee.number}</span>
                <span className="hr__name">{employee.fullName}</span>
                <StatusPill tone={TONE[status]}>
                  {t(`hr.status.${status}`, { date: formatFullDate(t, employee.hireDate) })}
                </StatusPill>
                <span className="hr__gross numeric-end">
                  <MoneyAmount amount={employee.salary.gross} />
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </AppShell>
  )
}
