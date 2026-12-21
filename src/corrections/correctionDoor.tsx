import { useTranslation } from 'react-i18next'
import { MoneyAmount } from '../components/MoneyAmount'
import { formatFullDate, periodLabel } from '../i18n/dates'
import type { Correction } from './corrections'

export type Step = 1 | 2 | 3 | 4

/** What the correction's door says at each step; before opening there is no correction yet. */
export function useCorrectionDoor(period: string, correction: Correction | undefined, shown: Step) {
  const { t } = useTranslation()
  const totals = correction?.totals
  const difference = totals ? <MoneyAmount amount={totals.net} sign="difference" /> : ''
  if (!correction)
    return {
      top: periodLabel(t, period),
      big: t('correction.door.title'),
      sub: t('correction.door.notOpened'),
    }
  if (shown === 1)
    return {
      top: periodLabel(t, period),
      big: t('correction.door.toFix', { count: correction.employees.length }),
      sub: t('correction.door.waiting'),
    }
  if (shown === 2)
    return totals
      ? { top: t('correction.door.difference'), big: difference, sub: t('correction.door.toPay') }
      : {
          top: t('run.door.notCalculated'),
          big: t('run.door.draft'),
          sub: t('correction.door.rules', { version: correction.ruleVersion }),
        }
  if (shown === 3)
    return { top: t('correction.door.difference'), big: difference, sub: t('run.door.readyToApprove') }
  const title = t('correction.title', { number: correction.number })
  return correction.paidOn
    ? { top: title, big: t('correction.door.paid'), sub: formatFullDate(t, correction.paidOn, true) }
    : { top: title, big: t('run.door.approved'), sub: t('correction.door.notPaid') }
}
