import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { Door } from '../components/Door'
import { MoneyAmount } from '../components/MoneyAmount'
import { Steps } from '../components/Steps'
import { ErrorLine } from '../components/ErrorLine'
import { capitalize, formatFullDate, localTime, monthName, parsePeriod, periodLabel } from '../i18n/dates'
import { CheckStep } from '../runs/CheckStep'
import { approveRun, calculateRun, useRun, type RunChange } from '../runs/runs'
import { WhatChanged } from '../runs/WhatChanged'
import { ApiError } from '../api'
import { NotFoundPage } from './NotFoundPage'
import './RunPage.css'

type Step = 1 | 2 | 3 | 4

/** A refused calculation names the people to check; any other error is one short line. */
function ActionError({ error }: { error: ApiError }) {
  const { t } = useTranslation()
  if (error.code === 'NEGATIVE_NET' && error.employees.length > 0)
    return (
      <p className="run__refused" role="alert">
        {t('run.negativeNet', { names: error.employees.join(', ') })}
      </p>
    )
  return <ErrorLine code={error.code} />
}

function ChangeText({ change }: { change: RunChange }) {
  const { from, to, employeeName: name } = change
  if (!to) return <Trans i18nKey="run.whyLeft" values={{ name }} />
  if (!from)
    return (
      <Trans i18nKey="run.whyJoined" values={{ name }} components={{ to: <MoneyAmount amount={to} /> }} />
    )
  return (
    <Trans
      i18nKey={Number(to) > Number(from) ? 'run.whyRaise' : 'run.whySalary'}
      values={{ name }}
      components={{ from: <MoneyAmount amount={from} />, to: <MoneyAmount amount={to} /> }}
    />
  )
}

export function RunPage() {
  const { t, i18n } = useTranslation()
  const { period = '' } = useParams()
  const [step, setStep] = useState<Step>(1)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<ApiError>()
  const [changesOpen, setChangesOpen] = useState(true)
  const { data: live, error, reload } = useRun(period)

  const parts = parsePeriod(period)
  if (!parts || error?.status === 404) return <NotFoundPage />

  const comparison = live?.comparison ?? null
  const previous = comparison ? parsePeriod(comparison.previousPeriod) : null
  const totals = live?.totals ?? null
  const approval = live?.approval ?? null
  // The sentence names one person, the first in alphabetical order, and counts the others.
  const firstName = live?.employees
    .map((e) => e.fullName)
    .sort((a, b) => a.localeCompare(b))[0]
    ?.split(' ')[0]
  // An approved run is final: it always opens on the last step.
  const shown: Step = live?.status === 'APPROVED' ? 4 : step

  function go(next: Step) {
    setActionError(undefined)
    setStep(next)
  }

  /** Sends calculate or approve, then reads the run again so every number comes from the API. */
  async function act(send: (period: string) => Promise<unknown>) {
    setBusy(true)
    setActionError(undefined)
    try {
      await send(period)
      reload()
    } catch (e) {
      setActionError(e instanceof ApiError ? e : new ApiError(0, 'UNKNOWN'))
    } finally {
      setBusy(false)
    }
  }

  function door() {
    if (shown === 1) {
      return {
        top: t('run.door.employees'),
        big: live ? t('run.door.ofTotal', { ready: live.readyCount, total: live.total }) : '',
        sub: t('run.door.ready'),
      }
    }
    if (shown === 2) {
      return totals
        ? {
            top: t('run.door.totalNet'),
            big: <MoneyAmount amount={totals.net} />,
            sub: t('run.door.currency'),
          }
        : { top: t('run.door.notCalculated'), big: t('run.door.draft'), sub: t('run.door.yet') }
    }
    if (shown === 3) {
      return {
        top: t('run.door.totalNet'),
        big: totals ? <MoneyAmount amount={totals.net} /> : '',
        sub: t('run.door.readyToApprove'),
      }
    }
    return { top: periodLabel(t, period), big: t('run.door.approved'), sub: t('run.door.locked') }
  }
  const doorText = door()

  return (
    <AppShell>
      <Door width={300} height={420} textTop={140} tone={shown === 4 ? 'admin' : 'blue'}>
        <div className="door__top" data-testid="door-top">
          {doorText.top}
        </div>
        <div className="door__big run__door-big">{doorText.big}</div>
        <div className="door__sub">{doorText.sub}</div>
      </Door>
      <div className="run__content">
        <div className="crumb">
          <Link to="/payroll/runs">{t('run.crumb')}</Link>
        </div>
        <h1 className="page-title run__title">
          {capitalize(monthName(t, parts.month))} <strong>{parts.year}</strong>
        </h1>
        <Steps
          current={shown}
          steps={[
            { key: 'check', label: t('run.steps.check') },
            { key: 'calculate', label: t('run.steps.calculate') },
            { key: 'approve', label: t('run.steps.approve') },
          ]}
        />

        {error && <ErrorLine code={error.code} />}
        {shown === 1 && live && <CheckStep run={live} onCheckAgain={reload} onNext={() => go(2)} />}

        {shown === 2 && (
          <>
            <div className="card run__panel">
              {!totals ? (
                <>
                  <p className="run__prompt">
                    {t('run.calculatePrompt', { count: live?.total ?? 0, version: live?.ruleVersion ?? '' })}
                  </p>
                  <Button onClick={() => act(calculateRun)} disabled={busy}>
                    {t('run.calculate')}
                  </Button>
                  {actionError && <ActionError error={actionError} />}
                </>
              ) : (
                <div className="run__summary">
                  <div className="run__summary-row">
                    <span>{t('run.totalNet')}</span>
                    <b>
                      <MoneyAmount amount={totals.net} />
                    </b>
                  </div>
                  {comparison && previous && comparison.lines && (
                    <>
                      <button
                        type="button"
                        className="run__summary-row run__toggle"
                        aria-expanded={changesOpen}
                        onClick={() => setChangesOpen(!changesOpen)}
                      >
                        <span>{t('run.comparedWith', { month: monthName(t, previous.month) })}</span>
                        <span>
                          <b>
                            <MoneyAmount amount={comparison.difference} sign="difference" />
                          </b>
                          <span className="run__toggle-text">
                            {t(changesOpen ? 'run.hideChanges' : 'run.whatChanged')}
                          </span>
                        </span>
                      </button>
                      {changesOpen && (
                        <WhatChanged lines={comparison.lines} rules={comparison.ruleChanges ?? []} />
                      )}
                    </>
                  )}
                  {comparison && previous && !comparison.lines && (
                    <div className="run__summary-row">
                      <span>{t('run.comparedWith', { month: monthName(t, previous.month) })}</span>
                      <span>
                        <MoneyAmount amount={comparison.difference} sign="difference" />
                      </span>
                    </div>
                  )}
                  {!comparison?.lines &&
                    comparison?.changes.map((change, index) => (
                      <div key={change.employeeName} className="run__summary-row">
                        <span>{index === 0 && t('run.why')}</span>
                        <span>
                          <ChangeText change={change} />
                        </span>
                      </div>
                    ))}
                  <div className="run__summary-row">
                    <span>{t('run.employerCost')}</span>
                    <span>
                      <MoneyAmount amount={totals.employerCost} />
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="run__actions">
              <Button variant="secondary" onClick={() => go(1)}>
                {t('run.back')}
              </Button>
              {totals && <Button onClick={() => go(3)}>{t('run.nextApprove')}</Button>}
            </div>
          </>
        )}

        {shown === 3 && (
          <>
            <div className="card run__panel">
              <p className="run__prompt">
                {t('run.approvePrompt', { count: totals?.headcount ?? 0, month: monthName(t, parts.month) })}
              </p>
              {actionError && <ActionError error={actionError} />}
            </div>
            <div className="run__actions">
              <Button variant="secondary" onClick={() => go(2)}>
                {t('run.back')}
              </Button>
              <Button onClick={() => act(approveRun)} disabled={busy}>
                {t('run.approve')}
              </Button>
            </div>
          </>
        )}

        {shown === 4 && (
          <>
            <div className="card run__panel">
              <p className="run__prompt run__prompt--tight">
                {approval &&
                  t('run.approvedBy', {
                    name: i18n.language === 'ar' ? approval.fullNameAr : approval.fullName,
                    date: formatFullDate(t, localTime(approval.at)),
                    time: localTime(approval.at).slice(11, 16),
                  })}
              </p>
              <p className="run__readable">
                {firstName &&
                  t('run.readable', {
                    name: firstName,
                    count: (totals?.headcount ?? 1) - 1,
                    month: monthName(t, parts.month),
                  })}
              </p>
            </div>
            <div className="run__actions run__actions--end">
              <Button to={`/payroll/runs/${period}/history`}>{t('run.seeHistory')}</Button>
            </div>
          </>
        )}
      </div>
    </AppShell>
  )
}
