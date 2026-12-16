import { Trans, useTranslation } from 'react-i18next'
import { formatMoney } from '../i18n/formatMoney'
import { formatQuantity, formatRate, fractionToPercent } from '../i18n/formatRate'
import { useLanguage } from '../i18n/useLanguage'
import type { WhyItem } from '../payslips/payslips'
import { MoneyAmount } from './MoneyAmount'

export function Percent({ fraction }: { fraction: string }) {
  const language = useLanguage()
  return <span className="money">{formatRate(fractionToPercent(fraction), language)}</span>
}

const mapValues = (values: Record<string, string> = {}, format: (v: string) => string) =>
  Object.fromEntries(Object.entries(values).map(([key, value]) => [key, format(value)]))

/** The sentence of one "Why?" line, with its stored numbers in the reader's format. */
export function WhyText({ item }: { item: WhyItem }) {
  const { t } = useTranslation()
  const language = useLanguage()
  if (item.code === 'CNSS_CALC' && item.base && item.rate)
    return (
      <Trans
        i18nKey="why.CNSS_CALC"
        components={{ base: <MoneyAmount amount={item.base} />, rate: <Percent fraction={item.rate} /> }}
      />
    )
  if (item.code === 'CSS' && item.rate)
    return (
      <Trans
        i18nKey="why.CSS_RATE"
        values={item.plain}
        components={{ rate: <Percent fraction={item.rate} /> }}
      />
    )
  const money = (value: string) => formatMoney(value, language)
  const days = item.plain?.days ?? ''
  const values = {
    ...item.plain,
    ...mapValues(item.money, money),
    ...mapValues(item.quantities, (value) => formatQuantity(value, language)),
    formula: item.segments?.map((s) => `${money(s.salary)} × ${s.days} ÷ ${days}`).join(' + '),
    items: item.items?.map((code) => t(`why.oneOff.${code}`)).join(', '),
    count: item.quantities?.days === undefined ? undefined : Number(item.quantities.days),
  }
  return <>{t(`why.${item.code}`, values)}</>
}
