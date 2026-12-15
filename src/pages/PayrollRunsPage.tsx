import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { ErrorLine } from '../components/ErrorLine'
import { MoneyAmount } from '../components/MoneyAmount'
import { StatusPill } from '../components/StatusPill'
import { formatDayMonth, localTime, periodLabel } from '../i18n/dates'
import { useRuns, type RunRow } from '../runs/runs'
import './PayrollRunsPage.css'

export function PayrollRunsPage() {
  const { t } = useTranslation()
  const { data: runs = [], error } = useRuns()
  const current = runs.find((run) => run.status !== 'APPROVED')

  return (
    <AppShell>
      <div className="column">
        <div className="runs__title-bar">
          <h1 className="page-title">
            <Trans i18nKey="runs.title" components={{ strong: <strong /> }} />
          </h1>
          {current && <Button to={`/payroll/runs/${current.period}`}>{t('runs.continue')}</Button>}
        </div>
        {error && <ErrorLine code={error.code} />}
        <div className="card">
          {runs.map((run) => (
            <RunLink key={run.period} run={run} />
          ))}
        </div>
        <p className="runs__note">{t('runs.note')}</p>
      </div>
    </AppShell>
  )
}

function RunLink({ run }: { run: RunRow }) {
  const { t } = useTranslation()
  const open = run.status !== 'APPROVED'
  return (
    <Link to={open ? `/payroll/runs/${run.period}` : `/payroll/runs/${run.period}/history`} className="row">
      <span className={open ? 'runs__period runs__period--open' : 'runs__period'}>
        {periodLabel(t, run.period)}
      </span>
      {open ? (
        <StatusPill tone={run.toFix > 0 ? 'attention' : 'neutral'}>
          {run.toFix > 0
            ? t('runs.draftToFix', { count: run.toFix })
            : t(run.status === 'CALCULATED' ? 'runs.calculated' : 'runs.draft')}
        </StatusPill>
      ) : (
        <StatusPill tone="ready">
          {t('runs.approved', { date: formatDayMonth(t, localTime(run.approvedAt ?? '')) })}
        </StatusPill>
      )}
      <span className="runs__net numeric-end">
        {run.totalNet ? <MoneyAmount amount={run.totalNet} /> : t('runs.draftNet')}
      </span>
    </Link>
  )
}
