import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../api'
import { Button } from '../components/Button'
import { ErrorLine } from '../components/ErrorLine'
import { formatDayLongMonth } from '../i18n/dates'
import { markPaid, paidOnError, type Payment } from './payments'

interface Props {
  base: string
  payment: Payment
  onPaid: () => void
  /** Rendered before the button, like Back in the run's two-step card. */
  before?: ReactNode
  label?: string
}

/** The day the bank paid, checked here for a quick answer and again by the server. */
export function PaidOnForm({ base, payment, onPaid, before, label }: Props) {
  const { t } = useTranslation()
  const { today } = payment
  const [paidOn, setPaidOn] = useState(today)
  const [error, setError] = useState<string>()
  const [failure, setFailure] = useState<string>()
  const [busy, setBusy] = useState(false)

  async function pay() {
    const problem = paidOnError(paidOn, payment.approvedOn, today)
    setError(problem ?? undefined)
    setFailure(undefined)
    if (problem) return
    setBusy(true)
    try {
      await markPaid(base, paidOn)
      onPaid()
    } catch (e) {
      setFailure(e instanceof ApiError ? e.code : 'UNKNOWN')
    }
    setBusy(false)
  }

  return (
    <div className="pay__date">
      <label className="pay__date-field">
        <span className="pay__label">{label ?? t('pay.paidOnLabel')}</span>
        <input type="date" value={paidOn} max={today} onChange={(e) => setPaidOn(e.target.value)} />
      </label>
      <div className="pay__date-actions">
        {before}
        <Button onClick={pay} disabled={busy}>
          {t('pay.markPaid')}
        </Button>
      </div>
      {error && (
        <p className="pay__error" role="alert">
          {t(error, { date: formatDayLongMonth(t, payment.approvedOn) })}
        </p>
      )}
      {failure && <ErrorLine code={failure} />}
    </div>
  )
}
