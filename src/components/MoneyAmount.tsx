import { useTranslation } from 'react-i18next'
import { formatMoney } from '../i18n/formatMoney'
import { useLanguage } from '../i18n/useLanguage'
import './MoneyAmount.css'

interface Props {
  /** A decimal string from the API, for example "2161.884". Never a calculated float. */
  amount: string
  /** deduction shows a minus, difference shows a plus or minus by its sign, none shows nothing extra. */
  sign?: 'none' | 'deduction' | 'difference'
  withCurrency?: boolean
}

const MINUS = '−'

/** One amount, 3 decimals, in the reader's format. Always reads left to right, even in Arabic. */
export function MoneyAmount({ amount, sign = 'none', withCurrency = false }: Props) {
  const language = useLanguage()
  const { t } = useTranslation()
  const negative = amount.trim().startsWith('-')
  const absolute = negative ? amount.trim().slice(1) : amount
  let prefix = ''
  if (sign === 'deduction') prefix = MINUS
  if (sign === 'difference') prefix = negative ? MINUS : Number(amount) > 0 ? '+' : ''
  const text = prefix + formatMoney(sign === 'none' ? amount : absolute, language)
  return (
    <>
      <span className="money">{text}</span>
      {withCurrency && <> {t('currency')}</>}
    </>
  )
}
