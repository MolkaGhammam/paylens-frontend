import { Trans, useTranslation } from 'react-i18next'
import type { WhyItem } from '../fixtures/payslips'
import { formatRate } from '../i18n/formatRate'
import { useLanguage } from '../i18n/useLanguage'
import { MoneyAmount } from './MoneyAmount'
import './WhyList.css'

/**
 * The "Why?" panel: for one payslip step, each input the rule used and its value.
 * The explanation is read from what was stored at calculation time (US-07), never recalculated.
 */
export function WhyList({ items, label }: { items: WhyItem[]; label: string }) {
  const { t } = useTranslation()
  const language = useLanguage()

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
                  rate: <span className="money">{formatRate(item.rate, language)}</span>,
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
    </div>
  )
}
