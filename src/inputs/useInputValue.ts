import { useTranslation } from 'react-i18next'
import { formatMoney } from '../i18n/formatMoney'
import { formatQuantity } from '../i18n/formatRate'
import { useLanguage } from '../i18n/useLanguage'
import type { PayInput } from './inputs'

/** An input's value in the user's language: hours and days with their unit, money with 3 decimals. */
export function useInputValue() {
  const { t } = useTranslation()
  const language = useLanguage()
  return (itemCode: PayInput['itemCode'], value: string) =>
    itemCode === 'OVERTIME' || itemCode === 'UNPAID_ABSENCE'
      ? t(`inputs.quantity.${itemCode === 'OVERTIME' ? 'HOURS' : 'DAYS'}`, {
          value: formatQuantity(value, language),
          count: Number(value),
        })
      : formatMoney(value, language)
}
