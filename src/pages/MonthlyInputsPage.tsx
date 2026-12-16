import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { MonthToggle } from '../components/MonthToggle'
import { StatusPill } from '../components/StatusPill'
import { PAY_ITEMS, PERIOD_INPUTS } from '../fixtures/inputs'
import { formatDayMonth, periodLabel } from '../i18n/dates'
import { InputPanel } from '../inputs/InputPanel'
import { InputValue } from '../inputs/InputValue'
import type { InputRow, ItemCode, PayInput } from '../inputs/inputs'
import { NotFoundPage } from './NotFoundPage'
import './MonthlyInputsPage.css'

interface Open {
  number: string
  editing: PayInput | null
}

const ORDER = PAY_ITEMS.map((item) => item.code)
const unitOf = (code: ItemCode) => PAY_ITEMS.find((item) => item.code === code)!.unit

export function MonthlyInputsPage() {
  const { t } = useTranslation()
  const { period = '' } = useParams()
  const navigate = useNavigate()
  const [months, setMonths] = useState(PERIOD_INPUTS)
  const [open, setOpen] = useState<Open | null>(null)
  const month = months[period]
  if (!month) return <NotFoundPage />

  const count = month.employees.reduce((total, e) => total + e.inputs.length, 0)

  function change(number: string, update: (inputs: PayInput[]) => PayInput[]) {
    const employees = month.employees.map((e) =>
      e.number === number
        ? {
            ...e,
            inputs: update(e.inputs).sort((a, b) => ORDER.indexOf(a.itemCode) - ORDER.indexOf(b.itemCode)),
          }
        : e,
    )
    setMonths({ ...months, [period]: { ...month, employees } })
    setOpen(null)
  }

  function tag(e: InputRow) {
    if (e.leavesOn) return t('inputs.leaves', { date: formatDayMonth(t, e.leavesOn) })
    if (e.joinedOn) return t('inputs.joined', { date: formatDayMonth(t, e.joinedOn) })
    return null
  }

  return (
    <AppShell>
      <div className="column inputs">
        <div className="inputs__head">
          <div>
            <p className="inputs__kicker">{t('inputs.title')}</p>
            <h1 className="page-title inputs__count">
              <Trans i18nKey="inputs.count" count={count} components={{ strong: <strong /> }} />
            </h1>
          </div>
          <MonthToggle
            label={t('inputs.months')}
            options={Object.keys(months).map((p) => ({ period: p, label: periodLabel(t, p) }))}
            current={period}
            onPick={(p) => {
              setOpen(null)
              navigate(`/hr/inputs/${p}`)
            }}
          />
        </div>
        {month.locked && (
          <p className="inputs__locked">{t('inputs.locked', { month: periodLabel(t, period) })}</p>
        )}
        <div className="card">
          {month.employees.map((e) => {
            const taken = e.inputs.map((i) => i.itemCode)
            const isOpen = open?.number === e.number
            const canAdd = !month.locked && taken.length < ORDER.length
            const addButton = (
              <button
                type="button"
                className="inputs__link"
                aria-label={`${t('inputs.add')} ${e.fullName}`}
                onClick={() => setOpen({ number: e.number, editing: null })}
              >
                {t('inputs.add')}
              </button>
            )
            return (
              <div key={e.number} className="inputs__person">
                <div className="inputs__row">
                  <div className="inputs__who">
                    <span>{e.fullName}</span>
                    {tag(e) && <StatusPill tone="neutral">{tag(e)}</StatusPill>}
                  </div>
                  <div className="inputs__lines">
                    {e.inputs.map((input, index) => (
                      <div key={input.itemCode} className="inputs__line">
                        <span className="inputs__label">{t(`inputs.item.${input.itemCode}`)}</span>
                        <b className="inputs__amount">
                          <InputValue unit={unitOf(input.itemCode)} value={input.value} />
                        </b>
                        {!month.locked && (
                          <button
                            type="button"
                            className="inputs__link"
                            aria-label={`${t('inputs.edit')} ${e.fullName} ${t(`inputs.item.${input.itemCode}`)}`}
                            onClick={() => setOpen({ number: e.number, editing: input })}
                          >
                            {t('inputs.edit')}
                          </button>
                        )}
                        {canAdd &&
                          (index === e.inputs.length - 1 ? (
                            addButton
                          ) : (
                            <span className="inputs__link inputs__link--slot" aria-hidden="true">
                              {t('inputs.add')}
                            </span>
                          ))}
                      </div>
                    ))}
                    {e.inputs.length === 0 && (
                      <div className="inputs__line">
                        <span className="inputs__label inputs__none">—</span>
                        {canAdd && addButton}
                      </div>
                    )}
                  </div>
                </div>
                {isOpen && (
                  <InputPanel
                    items={PAY_ITEMS.filter(
                      (item) => !taken.includes(item.code) || item.code === open.editing?.itemCode,
                    )}
                    editing={open.editing}
                    onSave={(input) =>
                      change(e.number, (inputs) => [
                        ...inputs.filter((i) => i.itemCode !== input.itemCode),
                        input,
                      ])
                    }
                    onRemove={() =>
                      change(e.number, (inputs) =>
                        inputs.filter((i) => i.itemCode !== open.editing?.itemCode),
                      )
                    }
                    onClose={() => setOpen(null)}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </AppShell>
  )
}
