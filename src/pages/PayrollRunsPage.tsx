import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { MoneyAmount } from '../components/MoneyAmount'
import { StatusPill } from '../components/StatusPill'
import { EMPLOYEES, readiness } from '../fixtures/employees'
import { RUNS } from '../fixtures/runs'
import { formatDayMonth, periodLabel } from '../i18n/dates'
import './PayrollRunsPage.css'

/** US-03: every run, the open one first. */
export function PayrollRunsPage() {
  const { t } = useTranslation()
  const toFix = EMPLOYEES.filter((employee) => readiness(employee) === 'FAMILY_MISSING').length

  return (
    <AppShell>
      <div className="column">
        <div className="runs__title-bar">
          <h1 className="page-title">
            <Trans i18nKey="runs.title" components={{ strong: <strong /> }} />
          </h1>
          <Button to="/payroll/runs/2026-12">{t('runs.continue')}</Button>
        </div>
        <div className="card">
          {RUNS.map((run) => {
            const open = run.status === 'DRAFT'
            return (
              <Link
                key={run.period}
                to={open ? `/payroll/runs/${run.period}` : `/payroll/runs/${run.period}/history`}
                className="row"
              >
                <span className={open ? 'runs__period runs__period--open' : 'runs__period'}>
                  {periodLabel(t, run.period)}
                </span>
                {open ? (
                  <StatusPill tone="attention">{t('runs.draftToFix', { count: toFix })}</StatusPill>
                ) : (
                  <StatusPill tone="ready">
                    {t('runs.approved', { date: formatDayMonth(t, run.approvedOn ?? '') })}
                  </StatusPill>
                )}
                <span className="runs__net numeric-end">
                  {run.totalNet ? <MoneyAmount amount={run.totalNet} /> : t('runs.draftNet')}
                </span>
              </Link>
            )
          })}
        </div>
        <p className="runs__note">{t('runs.note')}</p>
      </div>
    </AppShell>
  )
}
