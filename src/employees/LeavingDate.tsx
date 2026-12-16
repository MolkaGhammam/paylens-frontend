import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../api'
import { Button } from '../components/Button'
import { ErrorLine } from '../components/ErrorLine'
import { StatusPill } from '../components/StatusPill'
import { formatDayMonth } from '../i18n/dates'
import { setEndDate, type Employee } from './employees'

/** The last day paid (US-10). Emptying the field and saving means the person is not leaving. */
export function LeavingDate({ employee, onSaved }: { employee: Employee; onSaved: () => void }) {
  const { t } = useTranslation()
  const [value, setValue] = useState(employee.endDate ?? '')
  const [failure, setFailure] = useState<string>()
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    setFailure(undefined)
    try {
      await setEndDate(employee.number, value || null)
      onSaved()
    } catch (error) {
      setFailure(error instanceof ApiError ? error.code : 'UNKNOWN')
    }
    setSaving(false)
  }

  return (
    <span className="employee__leaving">
      <input
        type="date"
        aria-label={t('employee.leavingDate')}
        min={employee.hireDate}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <Button
        size="small"
        variant="secondary"
        disabled={saving || value === (employee.endDate ?? '')}
        onClick={save}
      >
        {t('employee.save')}
      </Button>
      {employee.endDate && (
        <StatusPill tone="neutral">
          {t('inputs.leaves', { date: formatDayMonth(t, employee.endDate) })}
        </StatusPill>
      )}
      {failure && <ErrorLine code={failure} />}
    </span>
  )
}
