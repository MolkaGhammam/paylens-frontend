import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api'
import { AppShell } from '../components/AppShell'
import { ErrorLine } from '../components/ErrorLine'
import { MonthToggle } from '../components/MonthToggle'
import { parsePeriod, periodLabel, shiftPeriod } from '../i18n/dates'
import { CorrectionPerson } from '../inputs/CorrectionPerson'
import { InputPerson } from '../inputs/InputPerson'
import {
  removeInput,
  saveCorrectionInput,
  saveInput,
  useOpenPeriod,
  usePayItems,
  usePeriodInputs,
  type ItemCode,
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
  const [editing, setEditing] = useState<{ number: string; item: ItemCode }>()
  const month = latest ?? data
  const correction = month?.correction

  async function write(request: () => Promise<PeriodInputs>) {
    try {
      setLatest(await request())
      setOpen(undefined)
      setEditing(undefined)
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
            <p className="inputs__kicker">
              {correction
                ? t('inputs.correctionKicker', { month: periodLabel(t, period) })
                : t('inputs.title')}
            </p>
            <h1 className="page-title inputs__count">
              {correction ? (
                <>
                  {t('correction.word')} <strong>{correction.number}</strong>
                </>
              ) : (
                month && <Trans i18nKey="inputs.count" count={count} components={{ strong: <strong /> }} />
              )}
            </h1>
          </div>
          <MonthToggle
            label={t('inputs.months')}
            options={months.map((p) => ({ period: p, label: periodLabel(t, p) }))}
            current={period}
            onPick={(p) => navigate(`/hr/inputs/${p}`)}
          />
        </div>
        {correction ? (
          <p className="inputs__locked">
            {t('inputs.correctionBanner', {
              month: periodLabel(t, period),
              number: correction.number,
            })}{' '}
            {t('inputs.correctionReason', { reason: correction.reason })}
          </p>
        ) : (
          month?.locked && (
            <p className="inputs__locked">{t('inputs.locked', { month: periodLabel(t, period) })}</p>
          )
        )}
        {error && <ErrorLine code={error.code} />}
        {failure && <ErrorLine code={failure} />}
        {month && (
          <div className="card">
            {month.employees.map((person) => {
              const corrected = correction?.employees.find((e) => e.number === person.number)
              if (corrected)
                return (
                  <CorrectionPerson
                    key={person.number}
                    person={corrected}
                    items={items}
                    open={editing?.number === person.number ? editing.item : undefined}
                    onOpen={(item) => setEditing({ number: person.number, item })}
                    onSave={(input) =>
                      write(() => saveCorrectionInput(period, correction!.number, person.number, input))
                    }
                    onClose={() => setEditing(undefined)}
                  />
                )
              return (
                <div key={person.number} className={correction ? 'inputs__muted' : undefined}>
                  <InputPerson
                    person={person}
                    items={items}
                    locked={month.locked || !!correction}
                    open={open?.number === person.number ? open.editing : undefined}
                    onOpen={(editing) => setOpen({ number: person.number, editing })}
                    onSave={(input) => write(() => saveInput(period, person.number, input))}
                    onRemove={(input) => write(() => removeInput(period, person.number, input.itemCode))}
                    onClose={() => setOpen(undefined)}
                  />
                </div>
              )
            })}
          </div>
        )}
      </div>
    </AppShell>
  )
}
