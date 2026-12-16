import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { ErrorLine } from '../components/ErrorLine'
import { MoneyAmount } from '../components/MoneyAmount'
import { StatusPill, type PillTone } from '../components/StatusPill'
import { readiness, useEmployees, type ReadinessCode } from '../employees/employees'
import { formatDayMonth, formatFullDate } from '../i18n/dates'
import './HrEmployeesPage.css'

const TONE: Record<ReadinessCode, PillTone> = {
  READY: 'ready',
  FAMILY_MISSING: 'attention',
  STARTS_LATER: 'neutral',
}

export function HrEmployeesPage() {
  const { t } = useTranslation()
  const { data: employees = [], error } = useEmployees()
  const toFix = employees.filter((employee) => readiness(employee) === 'FAMILY_MISSING')

  return (
    <AppShell>
      <div className="column">
        <div className="hr__title-bar">
          <h1 className="page-title">
            {employees.length > 0 && (
              <Trans
                i18nKey="hr.count"
                values={{ count: employees.length }}
                components={{ strong: <strong /> }}
              />
            )}
          </h1>
          <Button to="/hr/employees/new">{t('hr.add')}</Button>
        </div>
        {error && <ErrorLine code={error.code} />}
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
          {employees.map((employee) => {
            const status = readiness(employee)
            return (
              <Link key={employee.number} to={`/hr/employees/${employee.number}`} className="row">
                <span className="hr__number">{employee.number}</span>
                <span className="hr__name">{employee.fullName}</span>
                {employee.endDate ? (
                  <StatusPill tone="neutral">
                    {t('inputs.leaves', { date: formatDayMonth(t, employee.endDate) })}
                  </StatusPill>
                ) : (
                  <StatusPill tone={TONE[status]}>
                    {t(`hr.status.${status}`, { date: formatFullDate(t, employee.hireDate) })}
                  </StatusPill>
                )}
                <span className="hr__gross numeric-end">
                  {employee.salary && <MoneyAmount amount={employee.salary.gross} />}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </AppShell>
  )
}
