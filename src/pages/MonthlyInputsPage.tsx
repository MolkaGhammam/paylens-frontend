import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api'
import { AppShell } from '../components/AppShell'
import { ErrorLine } from '../components/ErrorLine'
import { MonthToggle } from '../components/MonthToggle'
import { parsePeriod, periodLabel, shiftPeriod } from '../i18n/dates'
import { InputPerson } from '../inputs/InputPerson'
import {
  removeInput,
  saveInput,
  useOpenPeriod,
  usePayItems,
  usePeriodInputs,
  type PayInput,
  type PeriodInputs,
} from '../inputs/inputs'
import { NotFoundPage } from './NotFoundPage'
import './MonthlyInputsPage.css'

/** /hr/inputs opens the first month that is not approved yet. */
export function OpenInputsPage() {
  const { data } = useOpenPeriod()
  return data ? <Navigate replace to={`/hr/inputs/${data.period}`} /> : <AppShell>{null}</AppShell>
}

export function MonthlyInputsPage() {
  const { period = '' } = useParams()
  return parsePeriod(period) ? <MonthlyInputs key={period} period={period} /> : <NotFoundPage />
}

function MonthlyInputs({ period }: { period: string }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data, error } = usePeriodInputs(period)
  const { data: items = [] } = usePayItems()
  const [latest, setLatest] = useState<PeriodInputs>()
  const [open, setOpen] = useState<{ number: string; editing: PayInput | null }>()
  const [failure, setFailure] = useState<string>()
  const month = latest ?? data

  async function write(request: () => Promise<PeriodInputs>) {
    try {
      setLatest(await request())
      setOpen(undefined)
      setFailure(undefined)
    } catch (e) {
      setFailure(e instanceof ApiError ? e.code : 'UNKNOWN')
    }
  }

  const count = month?.employees.reduce((total, e) => total + e.inputs.length, 0) ?? 0
  const months = [-1, 0, 1].map((shift) => shiftPeriod(period, shift))

  return (
    <AppShell>
      <div className="column inputs">
        <div className="inputs__head">
          <div>
            <p className="inputs__kicker">{t('inputs.title')}</p>
            <h1 className="page-title inputs__count">
              {month && <Trans i18nKey="inputs.count" count={count} components={{ strong: <strong /> }} />}
            </h1>
          </div>
          <MonthToggle
            label={t('inputs.months')}
            options={months.map((p) => ({ period: p, label: periodLabel(t, p) }))}
            current={period}
            onPick={(p) => navigate(`/hr/inputs/${p}`)}
          />
        </div>
        {month?.locked && (
          <p className="inputs__locked">{t('inputs.locked', { month: periodLabel(t, period) })}</p>
        )}
        {error && <ErrorLine code={error.code} />}
        {failure && <ErrorLine code={failure} />}
        {month && (
          <div className="card">
            {month.employees.map((person) => (
              <InputPerson
                key={person.number}
                person={person}
                items={items}
                locked={month.locked}
                open={open?.number === person.number ? open.editing : undefined}
                onOpen={(editing) => setOpen({ number: person.number, editing })}
                onSave={(input) => write(() => saveInput(period, person.number, input))}
                onRemove={(input) => write(() => removeInput(period, person.number, input.itemCode))}
                onClose={() => setOpen(undefined)}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
