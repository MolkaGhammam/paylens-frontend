import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/Button'
import { StatusPill } from '../components/StatusPill'
import { formatDayMonth } from '../i18n/dates'

/**
 * Prototype for US-10: the date is kept on this screen only. PR 5 saves it through
 * PUT /api/employees/{number}/end-date.
 */
export function LeavingDate({ endDate, hireDate }: { endDate: string | null; hireDate: string }) {
  const { t } = useTranslation()
  const [value, setValue] = useState(endDate ?? '')
  const [saved, setSaved] = useState(endDate)
  return (
    <span className="employee__leaving">
      <input
        type="date"
        aria-label={t('employee.leavingDate')}
        min={hireDate}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <Button size="small" variant="secondary" disabled={!value} onClick={() => setSaved(value)}>
        {t('employee.save')}
      </Button>
      {saved && (
        <StatusPill tone="neutral">{t('inputs.leaves', { date: formatDayMonth(t, saved) })}</StatusPill>
      )}
    </span>
  )
}
