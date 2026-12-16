import { Trans, useTranslation } from 'react-i18next'
import { MoneyAmount } from '../components/MoneyAmount'
import { formatDayLongMonth } from '../i18n/dates'
import { formatMoney } from '../i18n/formatMoney'
import { formatQuantity, formatRate, fractionToPercent } from '../i18n/formatRate'
import { useLanguage } from '../i18n/useLanguage'
import type { PayInput } from '../inputs/inputs'
import type { ChangeLine, RuleChange } from './runs'

function useInputText() {
  const { t } = useTranslation()
  const language = useLanguage()
  return (input: PayInput) => {
    const value =
      input.itemCode === 'OVERTIME' || input.itemCode === 'UNPAID_ABSENCE'
        ? t(`inputs.quantity.${input.itemCode === 'OVERTIME' ? 'HOURS' : 'DAYS'}`, {
            value: formatQuantity(input.value, language),
            count: Number(input.value),
          })
        : formatMoney(input.value, language)
    return t(`run.changes.item.${input.itemCode}`, { value })
  }
}

function Reason({ line }: { line: ChangeLine }) {
  const { t } = useTranslation()
  const inputText = useInputText()
  const name = line.employeeName
  const items = line.inputs.map(inputText).join(', ')
  if (line.reason === 'SALARY_CHANGED' && line.from && line.to)
    return (
      <Trans
        i18nKey={Number(line.to) > Number(line.from) ? 'run.whyRaise' : 'run.whySalary'}
        values={{ name }}
        components={{ from: <MoneyAmount amount={line.from} />, to: <MoneyAmount amount={line.to} /> }}
      />
    )
  if (line.reason === 'INPUT') return <>{t('run.changes.INPUT', { name, items })}</>
  const sentence = t(`run.changes.${line.reason}`, { name, date: formatDayLongMonth(t, line.on ?? '') })
  return <>{items ? `${sentence}, ${items}` : sentence}</>
}

/** Why the total moved since last month: one line per person, then the rules that changed. */
export function WhatChanged({ lines, rules }: { lines: ChangeLine[]; rules: RuleChange[] }) {
  const { t } = useTranslation()
  const language = useLanguage()
  const percent = (fraction: string) => formatRate(fractionToPercent(fraction), language)
  return (
    <div className="run__changes">
      {lines.map((line) => (
        <div key={line.employeeName} className="run__change">
          <span>
            <Reason line={line} />
          </span>
          <b>
            <MoneyAmount amount={line.difference} sign="difference" />
          </b>
        </div>
      ))}
      {rules.map((rule) => (
        <div key={rule.code} className="run__change run__change--rule">
          {t(`run.changes.rule.${rule.code}`, {
            from: percent(rule.from),
            to: percent(rule.to),
            version: rule.version,
          })}
        </div>
      ))}
    </div>
  )
}
