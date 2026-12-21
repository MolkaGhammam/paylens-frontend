import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../api'
import { Button } from '../components/Button'
import { ErrorLine } from '../components/ErrorLine'
import type { RunPerson } from '../runs/runs'
import { openCorrection } from './corrections'

/** Step 1 before opening: what was wrong, and whose January inputs HR may change. */
export function OpenCorrectionForm({ period, employees }: { period: string; employees: RunPerson[] }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [reason, setReason] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [problem, setProblem] = useState<string>()
  const [busy, setBusy] = useState(false)

  const toggle = (number: string) =>
    setPicked(picked.includes(number) ? picked.filter((n) => n !== number) : [...picked, number])

  async function open() {
    const text = reason.trim()
    if (text.length < 3) return setProblem('CORRECTION_REASON_REQUIRED')
    if (picked.length === 0) return setProblem('CORRECTION_EMPLOYEES_REQUIRED')
    setBusy(true)
    try {
      const opened = await openCorrection(period, text, picked)
      navigate(`/payroll/runs/${period}/corrections/${opened.number}`, { replace: true })
    } catch (e) {
      setProblem(e instanceof ApiError ? e.code : 'UNKNOWN')
      setBusy(false)
    }
  }

  return (
    <>
      <div className="card run__panel">
        <label htmlFor="correction-reason" className="correction__label">
          {t('correction.reasonLabel')}
        </label>
        <textarea
          id="correction-reason"
          className="correction__reason"
          rows={2}
          maxLength={200}
          value={reason}
          placeholder={t('correction.reasonPlaceholder')}
          onChange={(e) => {
            setReason(e.target.value)
            setProblem(undefined)
          }}
        />
        <div className="correction__label correction__label--gap" id="correction-people">
          {t('correction.employees')}
        </div>
        <div className="correction__people" role="group" aria-labelledby="correction-people">
          {employees.map((e) => (
            <button
              key={e.number}
              type="button"
              className="correction__person"
              aria-pressed={picked.includes(e.number)}
              onClick={() => {
                toggle(e.number)
                setProblem(undefined)
              }}
            >
              {e.fullName}
            </button>
          ))}
        </div>
        {problem && <ErrorLine code={problem} />}
      </div>
      <div className="run__actions">
        <Button variant="secondary" to={`/payroll/runs/${period}`}>
          {t('correction.cancel')}
        </Button>
        <Button onClick={open} disabled={busy}>
          {t('correction.open')}
        </Button>
      </div>
    </>
  )
}
