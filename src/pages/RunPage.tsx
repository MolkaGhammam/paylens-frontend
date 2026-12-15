import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { Door } from '../components/Door'
import { MoneyAmount } from '../components/MoneyAmount'
import { Steps } from '../components/Steps'
import { ErrorLine } from '../components/ErrorLine'
import { DECEMBER_RUN } from '../fixtures/runs'
import { NOW } from '../fixtures/storyline'
import { capitalize, formatFullDate, monthName, parsePeriod, periodLabel } from '../i18n/dates'
import { CheckStep } from '../runs/CheckStep'
import { calculateRun, useRun } from '../runs/runs'
import { ApiError } from '../api'
import { useSession } from '../session/SessionContext'
import { NotFoundPage } from './NotFoundPage'
import './RunPage.css'

type Step = 1 | 2 | 3 | 4

export function RunPage() {
  const { t } = useTranslation()
  const { period = '' } = useParams()
  const { person } = useSession()
  const [step, setStep] = useState<Step>(1)
  const [calculating, setCalculating] = useState(false)
  const [calculateError, setCalculateError] = useState<string>()
  const { data: live, error, reload } = useRun(period)

  const parts = parsePeriod(period)
  if (!parts || error?.status === 404) return <NotFoundPage />

  const run = DECEMBER_RUN
  const previous = parsePeriod(run.previousPeriod)
  const totals = live?.totals ?? null

  async function calculate() {
    setCalculating(true)
    setCalculateError(undefined)
    try {
      await calculateRun(period)
      reload()
    } catch (e) {
      setCalculateError(e instanceof ApiError ? e.code : 'UNKNOWN')
    } finally {
      setCalculating(false)
    }
  }

  function door() {
    if (step === 1) {
      return {
        top: t('run.door.employees'),
        big: live ? t('run.door.ofTotal', { ready: live.readyCount, total: live.total }) : '',
        sub: t('run.door.ready'),
      }
    }
    if (step === 2) {
      return totals
        ? {
            top: t('run.door.totalNet'),
            big: <MoneyAmount amount={totals.net} />,
            sub: t('run.door.currency'),
          }
        : { top: t('run.door.notCalculated'), big: t('run.door.draft'), sub: t('run.door.yet') }
    }
    if (step === 3) {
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
      <Door width={300} height={420} textTop={140} tone={step === 4 ? 'admin' : 'blue'}>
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
          current={step}
          steps={[
            { key: 'check', label: t('run.steps.check') },
            { key: 'calculate', label: t('run.steps.calculate') },
            { key: 'approve', label: t('run.steps.approve') },
          ]}
        />

        {error && <ErrorLine code={error.code} />}
        {step === 1 && live && <CheckStep run={live} onCheckAgain={reload} onNext={() => setStep(2)} />}

        {step === 2 && (
          <>
            <div className="card run__panel">
              {!totals ? (
                <>
                  <p className="run__prompt">
                    {t('run.calculatePrompt', { count: live?.total ?? 0, version: live?.ruleVersion ?? '' })}
                  </p>
                  <Button onClick={calculate} disabled={calculating}>
                    {t('run.calculate')}
                  </Button>
                  {calculateError && <ErrorLine code={calculateError} />}
                </>
              ) : (
                <div className="run__summary">
                  <div className="run__summary-row">
                    <span>{t('run.totalNet')}</span>
                    <b>
                      <MoneyAmount amount={totals.net} />
                    </b>
                  </div>
                  <div className="run__summary-row">
                    <span>
                      {t('run.comparedWith', { month: previous ? monthName(t, previous.month) : '' })}
                    </span>
                    <span>
                      <MoneyAmount amount={run.difference} sign="difference" />
                    </span>
                  </div>
                  <div className="run__summary-row">
                    <span>{t('run.why')}</span>
                    <span>
                      <Trans
                        i18nKey="run.whyRaise"
                        values={{ name: run.reason.employeeName }}
                        components={{
                          from: <MoneyAmount amount={run.reason.from} />,
                          to: <MoneyAmount amount={run.reason.to} />,
                        }}
                      />
                    </span>
                  </div>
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
              <Button variant="secondary" onClick={() => setStep(1)}>
                {t('run.back')}
              </Button>
              {totals && <Button onClick={() => setStep(3)}>{t('run.nextApprove')}</Button>}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="card run__panel">
              <p className="run__prompt">{t('run.approvePrompt', { count: totals?.headcount ?? 0 })}</p>
            </div>
            <div className="run__actions">
              <Button variant="secondary" onClick={() => setStep(2)}>
                {t('run.back')}
              </Button>
              <Button onClick={() => setStep(4)}>{t('run.approve')}</Button>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <div className="card run__panel">
              <p className="run__prompt run__prompt--tight">
                {t('run.approvedBy', {
                  name: person?.fullName ?? '',
                  date: formatFullDate(t, NOW),
                  time: NOW.split('T')[1].slice(0, 5),
                })}
              </p>
              <p className="run__readable">
                {t('run.readable', { name: 'Amira', count: (totals?.headcount ?? 1) - 1 })}
              </p>
            </div>
            <div className="run__actions">
              <Button variant="secondary" onClick={() => setStep(1)}>
                {t('run.replay')}
              </Button>
              <Button to={`/payroll/runs/${period}/history`}>{t('run.seeHistory')}</Button>
            </div>
          </>
        )}
      </div>
    </AppShell>
  )
}
