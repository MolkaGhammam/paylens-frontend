import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../api'
import { Button } from '../components/Button'
import { StatusPill } from '../components/StatusPill'
import { prettyRib } from '../payments/payments'
import { setBankAccount, type Employee } from './employees'

/** HR types the RIB; the server removes spaces and checks the key. */
export function BankAccount({ employee, onSaved }: { employee: Employee; onSaved: () => void }) {
  const { t } = useTranslation()
  const [editing, setEditing] = useState(!employee.rib)
  const [value, setValue] = useState('')
  const [failure, setFailure] = useState<string>()
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  async function save() {
    setBusy(true)
    setFailure(undefined)
    try {
      await setBankAccount(employee.number, value)
      setEditing(false)
      setSaved(true)
      onSaved()
    } catch (e) {
      setFailure(e instanceof ApiError ? e.code : 'UNKNOWN')
    }
    setBusy(false)
  }

  return (
    <div className="employee__bank">
      <label htmlFor="rib" className="employee__bank-label">
        {t('employee.rib')}
      </label>
      {editing || !employee.rib ? (
        <>
          <div className="employee__bank-row">
            <input
              id="rib"
              dir="ltr"
              inputMode="numeric"
              autoComplete="off"
              placeholder={t('employee.ribPlaceholder')}
              className={failure ? 'employee__rib employee__rib--error' : 'employee__rib'}
              value={value}
              onChange={(e) => {
                setValue(e.target.value)
                setFailure(undefined)
              }}
            />
            <Button
              variant="secondary"
              size="small"
              ariaLabel={t('employee.saveRib')}
              onClick={save}
              disabled={busy}
            >
              {t('employee.save')}
            </Button>
          </div>
          {failure && (
            <p className="employee__bank-error" role="alert">
              {t(`errors.${failure}`, { defaultValue: t('errors.UNKNOWN') })}
            </p>
          )}
        </>
      ) : (
        <div className="employee__bank-row">
          <span dir="ltr" className="employee__rib-saved">
            {prettyRib(employee.rib)}
          </span>
          {saved && <StatusPill tone="ready">{t('employee.saved')}</StatusPill>}
          <button type="button" className="employee__link" onClick={() => setEditing(true)}>
            {t('employee.change')}
          </button>
        </div>
      )}
    </div>
  )
}
