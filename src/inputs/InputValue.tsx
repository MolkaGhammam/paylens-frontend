import { useTranslation } from 'react-i18next'
import { MoneyAmount } from '../components/MoneyAmount'
import { formatQuantity } from '../i18n/formatRate'
import { useLanguage } from '../i18n/useLanguage'
import type { ItemUnit } from './inputs'

/** An input's value in the reader's format: amounts with 3 decimals, hours and days with their unit. */
export function InputValue({ unit, value }: { unit: ItemUnit; value: string }) {
  const { t } = useTranslation()
  const language = useLanguage()
  if (unit === 'AMOUNT') return <MoneyAmount amount={value} />
  const text = formatQuantity(value, language)
  return <span className="money">{t(`inputs.quantity.${unit}`, { value: text, count: Number(value) })}</span>
}
