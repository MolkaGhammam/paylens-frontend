import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { Door } from '../components/Door'
import { MoneyAmount } from '../components/MoneyAmount'
import { Steps } from '../components/Steps'
import { StatusPill } from '../components/StatusPill'
import { readiness } from '../employees/employees'
import { EMPLOYEES } from '../fixtures/employees'
import { DECEMBER_RUN } from '../fixtures/runs'
import { NOW } from '../fixtures/storyline'
import { capitalize, formatFullDate, monthName, parsePeriod, periodLabel } from '../i18n/dates'
import { useSession } from '../session/SessionContext'
import { NotFoundPage } from './NotFoundPage'
import './RunPage.css'

type Step = 1 | 2 | 3 | 4

export function RunPage() {
  const { t } = useTranslation()
  const { period = '' } = useParams()
  const { person } = useSession()
  const [step, setStep] = useState<Step>(1)
  const [fixed, setFixed] = useState(false)
  const [calculated, setCalculated] = useState(false)

  const parts = parsePeriod(period)
  if (period !== DECEMBER_RUN.period || !parts) return <NotFoundPage />

  const people = EMPLOYEES.filter((employee) => readiness(employee, period) !== 'STARTS_LATER')
  const blocked = people.filter((employee) => readiness(employee, period) === 'FAMILY_MISSING' && !fixed)
  const readyCount = people.length - blocked.length
  const run = DECEMBER_RUN
  const previous = parsePeriod(run.previousPeriod)

  function door() {
    if (step === 1) {
      return {
        top: t('run.door.employees'),
        big: t('run.door.ofTotal', { ready: readyCount, total: people.length }),
        sub: t('run.door.ready'),
      }
    }
    if (step === 2) {
      return calculated
        ? {
            top: t('run.door.totalNet'),
            big: <MoneyAmount amount={run.totalNet} />,
            sub: t('run.door.currency'),
          }
        : { top: t('run.door.notCalculated'), big: t('run.door.draft'), sub: t('run.door.yet') }
    }
    if (step === 3) {
      return {
        top: t('run.door.totalNet'),
        big: <MoneyAmount amount={run.totalNet} />,
        sub: t('run.door.readyToApprove'),
      }
    }
    return { top: periodLabel(t, period), big: t('run.door.approved'), sub: t('run.door.locked') }
  }
  const doorText = door()

  function reset() {
    setStep(1)
    setFixed(false)
    setCalculated(false)
  }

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

        {step === 1 && (
          <>
            {blocked.length > 0 && (
              <div className="run__alert">
                <span>
                  <Trans i18nKey="run.toFix" count={blocked.length} components={{ strong: <strong /> }} />
                </span>
                <Button variant="secondary" attention onClick={() => setFixed(true)}>
                  {t('run.checkAgain')}
                </Button>
              </div>
            )}
            <div className="card">
              {people.map((employee) => {
                const status = fixed ? 'READY' : readiness(employee, period)
                return (
                  <div key={employee.number} className="run__person">
                    <span className="run__person-name">{employee.fullName}</span>
                    <span className="run__person-gross">
                      <MoneyAmount amount={employee.salary.gross} />
                    </span>
                    <StatusPill tone={status === 'READY' ? 'ready' : 'attention'}>
                      {t(`run.status.${status}`)}
                    </StatusPill>
                  </div>
                )
              })}
            </div>
            <div className="run__actions run__actions--end">
              <Button disabled={blocked.length > 0} onClick={() => setStep(2)}>
                {t('run.next')}
              </Button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="card run__panel">
              {!calculated ? (
                <>
                  <p className="run__prompt">
                    {t('run.calculatePrompt', { count: run.employeeCount, version: '2026.1' })}
                  </p>
                  <Button onClick={() => setCalculated(true)}>{t('run.calculate')}</Button>
                </>
              ) : (
                <div className="run__summary">
                  <div className="run__summary-row">
                    <span>{t('run.totalNet')}</span>
                    <b>
                      <MoneyAmount amount={run.totalNet} />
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
                      <MoneyAmount amount={run.employerCost} />
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="run__actions">
              <Button variant="secondary" onClick={() => setStep(1)}>
                {t('run.back')}
              </Button>
              {calculated && <Button onClick={() => setStep(3)}>{t('run.nextApprove')}</Button>}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="card run__panel">
              <p className="run__prompt">{t('run.approvePrompt', { count: run.employeeCount })}</p>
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
                {t('run.readable', { name: 'Amira', count: run.employeeCount - 1 })}
              </p>
            </div>
            <div className="run__actions">
              <Button variant="secondary" onClick={reset}>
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
