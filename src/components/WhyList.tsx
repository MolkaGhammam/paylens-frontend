import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import type { Explanation, ExplainRow, WhyItem } from '../payslips/payslips'
import { formatFullDate } from '../i18n/dates'
import { formatRate, fractionToPercent } from '../i18n/formatRate'
import { useLanguage } from '../i18n/useLanguage'
import { MoneyAmount } from './MoneyAmount'
import './WhyList.css'

function Percent({ fraction }: { fraction: string }) {
  const language = useLanguage()
  return <span className="money">{formatRate(fractionToPercent(fraction), language)}</span>
}

function Row({ row }: { row: ExplainRow }) {
  const { t } = useTranslation()
  return (
    <div className="why__row">
      <span>{t(`explain.input.${row.code}`)}</span>
      <span>
        {row.amount && (
          <MoneyAmount
            amount={row.amount}
            sign={row.deduction && Number(row.amount) > 0 ? 'deduction' : 'none'}
          />
        )}
        {row.rate && (
          <Trans i18nKey="explain.percent" components={{ rate: <Percent fraction={row.rate} /> }} />
        )}
      </span>
    </div>
  )
}

function Rule({ rule }: { rule: Explanation }) {
  const { t } = useTranslation()
  const name = t(`explain.rule.${rule.rule}`)
  return (
    <section className="why__rule" aria-label={name}>
      <h3 className="why__rule-name">{name}</h3>
      {rule.rows.map((row) => (
        <Row key={row.code} row={row} />
      ))}
      {rule.brackets?.map((b) => (
        <div key={b.from} className="why__row why__row--quiet">
          <span>
            <Trans
              i18nKey={b.to ? 'explain.bracket' : 'explain.bracketTop'}
              components={{
                from: <MoneyAmount amount={b.from} />,
                to: <MoneyAmount amount={b.to ?? b.from} />,
                rate: <Percent fraction={b.rate} />,
              }}
            />
          </span>
          <MoneyAmount amount={b.tax} />
        </div>
      ))}
      {rule.after?.map((row) => (
        <Row key={row.code} row={row} />
      ))}
      <p className="why__formula">{t(`explain.formula.${rule.rule}`)}</p>
    </section>
  )
}

/** Reads what was stored at calculation time (US-07); nothing is recalculated. */
export function WhyList({
  items,
  label,
  explain = [],
  version,
  validFrom,
}: {
  items: WhyItem[]
  label: string
  explain?: Explanation[]
  version?: string | null
  validFrom?: string | null
}) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <div className="why" role="region" aria-label={label} aria-live="polite">
      {items.map((item, index) => (
        <div key={item.code} className={index === 2 ? 'why__row why__row--quiet' : 'why__row'}>
          <span>
            {item.code === 'CNSS_CALC' && item.base && item.rate ? (
              <Trans
                i18nKey="why.CNSS_CALC"
                components={{
                  base: <MoneyAmount amount={item.base} />,
                  rate: <Percent fraction={item.rate} />,
                }}
              />
            ) : (
              t(`why.${item.code}`)
            )}
          </span>
          <span>
            {item.amount && <MoneyAmount amount={item.amount} />}
            {item.valueCode && t(`why.value.${item.valueCode}`)}
          </span>
        </div>
      ))}
      {explain.length > 0 && (
        <>
          <button type="button" className="why__toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
            {t(open ? 'explain.hide' : 'explain.show')}
          </button>
          {open && (
            <div className="why__details">
              {version && validFrom && (
                <p className="why__version">
                  {t('explain.version', { version, date: formatFullDate(t, validFrom, true) })}
                </p>
              )}
              {explain.map((rule) => (
                <Rule key={rule.rule} rule={rule} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
