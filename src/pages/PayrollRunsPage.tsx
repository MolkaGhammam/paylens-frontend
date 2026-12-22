import { Trans, useTranslation } from 'react-i18next'
import { Fragment, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../api'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { ErrorLine } from '../components/ErrorLine'
import { MoneyAmount } from '../components/MoneyAmount'
import { StatusPill } from '../components/StatusPill'
import { formatDayMonth, localTime, monthName, parsePeriod, periodLabel, shiftPeriod } from '../i18n/dates'
import { openRun, useRuns, type CorrectionSummary, type RunRow } from '../runs/runs'
import './PayrollRunsPage.css'

export function PayrollRunsPage() {
  const { t } = useTranslation()
  const { data: runs = [], error } = useRuns()
  const current = runs.find((run) => !closed(run))
  const toPay = runs.find((run) => run.status === 'APPROVED' && run === runs[0])
  const next = !current && runs.length > 0 ? shiftPeriod(runs[0].period, 1) : null

  return (
    <AppShell>
      <div className="column">
        <div className="runs__title-bar">
          <h1 className="page-title">
            <Trans i18nKey="runs.title" components={{ strong: <strong /> }} />
          </h1>
          {current && (
            <Button to={`/payroll/runs/${current.period}`}>
              {t('runs.continue', { month: monthName(t, parsePeriod(current.period)!.month) })}
            </Button>
          )}
          {toPay && (
            <Button variant={next ? 'secondary' : 'primary'} to={`/payroll/runs/${toPay.period}`}>
              {t('runs.pay', { month: monthName(t, parsePeriod(toPay.period)!.month) })}
            </Button>
          )}
          {next && <OpenNext period={next} />}
        </div>
        {error && <ErrorLine code={error.code} />}
        <div className="card">
          {runs.map((run) => (
            <Fragment key={run.period}>
              <RunLink run={run} />
              {run.corrections?.map((c) => (
                <CorrectionLink key={c.number} period={run.period} correction={c} />
              ))}
            </Fragment>
          ))}
        </div>
        <p className="runs__note">{t('runs.note')}</p>
      </div>
    </AppShell>
  )
}

/** Opens the month after the last approved one, then goes to its check step. */
function OpenNext({ period }: { period: string }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [failure, setFailure] = useState<string>()
  async function open() {
    try {
      await openRun(period)
      navigate(`/payroll/runs/${period}`)
    } catch (error) {
      setFailure(error instanceof ApiError ? error.code : 'UNKNOWN')
    }
  }
  return (
    <>
      <Button onClick={open}>{t('runs.open', { month: periodLabel(t, period) })}</Button>
      {failure && <ErrorLine code={failure} />}
    </>
  )
}

const closed = (run: RunRow) => run.status === 'APPROVED' || run.status === 'PAID'

/** An open or paid month opens on its run page; an approved one not yet paid, on its history. */
function RunLink({ run }: { run: RunRow }) {
  const { t } = useTranslation()
  const open = !closed(run)
  const toHistory = run.status === 'APPROVED'
  return (
    <Link
      to={toHistory ? `/payroll/runs/${run.period}/history` : `/payroll/runs/${run.period}`}
      className="row"
    >
      <span className={open ? 'runs__period runs__period--open' : 'runs__period'}>
        {periodLabel(t, run.period)}
      </span>
      {open ? (
        <StatusPill tone={run.toFix > 0 ? 'attention' : 'neutral'}>
          {run.toFix > 0
            ? t('runs.draftToFix', { count: run.toFix })
            : t(run.status === 'CALCULATED' ? 'runs.calculated' : 'runs.draft')}
        </StatusPill>
      ) : run.paidOn ? (
        <StatusPill tone="ready">{t('runs.paid', { date: formatDayMonth(t, run.paidOn) })}</StatusPill>
      ) : (
        <StatusPill tone="ready">
          {t('runs.approvedNotPaid', { date: formatDayMonth(t, localTime(run.approvedAt ?? '')) })}
        </StatusPill>
      )}
      <span className="runs__net numeric-end">
        {run.totalNet ? <MoneyAmount amount={run.totalNet} /> : t('runs.draftNet')}
      </span>
    </Link>
  )
}

/** A correction sits under its month: its changed items, its state and the difference it pays. */
function CorrectionLink({ period, correction }: { period: string; correction: CorrectionSummary }) {
  const { t } = useTranslation()
  const items = correction.items.map((code) => t(`inputs.item.${code}`).toLowerCase()).join(', ')
  const settled = correction.status === 'APPROVED' || correction.status === 'PAID'
  return (
    <Link to={`/payroll/runs/${period}/corrections/${correction.number}`} className="row runs__correction">
      <span className="runs__period">
        {items
          ? t('runs.correctionItems', { number: correction.number, items })
          : t('correction.title', { number: correction.number })}
      </span>
      {settled ? (
        <StatusPill tone="ready">
          {correction.paidOn
            ? t('runs.paid', { date: formatDayMonth(t, correction.paidOn) })
            : t('runs.approvedNotPaid', { date: formatDayMonth(t, localTime(correction.approvedAt ?? '')) })}
        </StatusPill>
      ) : (
        <StatusPill tone="neutral">
          {t(correction.status === 'CALCULATED' ? 'runs.calculated' : 'runs.draft')}
        </StatusPill>
      )}
      <span className="runs__net numeric-end">
        {correction.difference ? (
          <MoneyAmount amount={correction.difference} sign="difference" />
        ) : (
          t('runs.draftNet')
        )}
      </span>
    </Link>
  )
}
