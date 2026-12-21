import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../api'
import { Button } from '../components/Button'
import { ErrorLine } from '../components/ErrorLine'
import { MoneyAmount } from '../components/MoneyAmount'
import { monthName, parsePeriod } from '../i18n/dates'
import { useNameList } from '../i18n/useNameList'
import { useInputValue } from '../inputs/useInputValue'
import type { Correction, CorrectionLine } from './corrections'

const monthOf = (t: TFunction, correction: Correction) => monthName(t, parsePeriod(correction.period)!.month)

/** Step 1 once opened: HR changes the inputs, payroll waits. */
export function WaitStep({ correction, onNext }: { correction: Correction; onNext: () => void }) {
  const { t } = useTranslation()
  const names = useNameList()
  const changed = correction.employees.filter((e) => e.changed).length
  return (
    <>
      <div className="card run__panel">
        <p className="run__prompt correction__wait">
          {t('correction.waitLine', {
            number: correction.number,
            month: monthOf(t, correction),
            names: names(correction.employees.map((e) => e.fullName)),
          })}
        </p>
        <div className="run__summary-row correction__hr">
          <span>{t('correction.hrChanged')}</span>
          <b>{t('correction.ofTotal', { done: changed, total: correction.employees.length })}</b>
        </div>
        <p className="correction__note">{t('correction.originalsStay', { month: monthOf(t, correction) })}</p>
      </div>
      <div className="run__actions run__actions--end">
        {changed > 0 && <Button onClick={onNext}>{t('run.next')}</Button>}
      </div>
    </>
  )
}

function LineText({ line }: { line: CorrectionLine }) {
  const { t } = useTranslation()
  const value = useInputValue()
  const changes = line.changes.map((c) =>
    t(`run.changes.item.${c.itemCode}`, {
      value: t('correction.fromTo', {
        from: value(c.itemCode, c.from ?? '0'),
        to: value(c.itemCode, c.to ?? '0'),
      }),
    }),
  )
  return <>{`${line.fullName}: ${changes.join(', ')}`}</>
}

interface CalculateProps {
  correction: Correction
  busy: boolean
  error?: ApiError
  onCalculate: () => void
  onBack: () => void
  onNext: () => void
}

/** Step 2: the same engine, the period's rules; only the differences are shown. */
export function CalculateStep({ correction, busy, error, onCalculate, onBack, onNext }: CalculateProps) {
  const { t } = useTranslation()
  const { totals } = correction
  const month = monthOf(t, correction)
  return (
    <>
      <div className="card run__panel">
        {!totals ? (
          <>
            <p className="run__prompt">
              {t('correction.calculatePrompt', {
                count: correction.employees.length,
                month,
                version: correction.ruleVersion,
              })}
            </p>
            {error?.code !== 'CORRECTION_NO_CHANGE' && (
              <Button onClick={onCalculate} disabled={busy}>
                {t('run.calculate')}
              </Button>
            )}
            {error?.code === 'CORRECTION_NO_CHANGE' ? (
              <p className="run__refused" role="alert">
                {t('errors.CORRECTION_NO_CHANGE')}
              </p>
            ) : (
              error && <ErrorLine code={error.code} />
            )}
          </>
        ) : (
          <>
            <div className="correction__big-label">
              {t(Number(totals.net) < 0 ? 'correction.toRecover' : 'correction.toPay', { month })}
            </div>
            <div className="correction__big">
              <MoneyAmount amount={totals.net} sign="difference" />
            </div>
            <div className="correction__lines">
              {correction.lines.map((line) => (
                <div key={line.number} className="run__change">
                  <span>
                    <LineText line={line} />
                  </span>
                  <b>
                    <MoneyAmount amount={line.difference} sign="difference" />
                  </b>
                </div>
              ))}
            </div>
            <div className="run__summary-row correction__cost">
              <span>{t('run.employerCost')}</span>
              <span>
                <MoneyAmount amount={totals.employerCost} sign="difference" />
              </span>
            </div>
          </>
        )}
      </div>
      <div className="run__actions">
        <Button variant="secondary" onClick={onBack}>
          {t('run.back')}
        </Button>
        {totals && <Button onClick={onNext}>{t('run.nextApprove')}</Button>}
      </div>
    </>
  )
}

interface ApproveProps {
  correction: Correction
  busy: boolean
  error?: ApiError
  onApprove: () => void
  onBack: () => void
}

/** Step 3: approving locks the correction; the original payslips stay in the history. */
export function ApproveStep({ correction, busy, error, onApprove, onBack }: ApproveProps) {
  const { t } = useTranslation()
  const names = useNameList()
  const first = correction.employees.map((e) => e.fullName.split(' ')[0])
  return (
    <>
      <div className="card run__panel">
        <p className="run__prompt">
          {t('correction.approvePrompt', {
            number: correction.number,
            names: names(first),
            count: first.length,
            month: monthOf(t, correction),
          })}
        </p>
        {error && <ErrorLine code={error.code} />}
      </div>
      <div className="run__actions">
        <Button variant="secondary" onClick={onBack}>
          {t('run.back')}
        </Button>
        <Button onClick={onApprove} disabled={busy}>
          {t('run.approve')}
        </Button>
      </div>
    </>
  )
}
