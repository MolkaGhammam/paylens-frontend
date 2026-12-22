import { Trans, useTranslation } from 'react-i18next'
import { MoneyAmount } from '../components/MoneyAmount'
import { formatDayLongMonth, formatDayMonth, localTime } from '../i18n/dates'
import { formatMoney } from '../i18n/formatMoney'
import { useLanguage } from '../i18n/useLanguage'
import { useNameList } from '../i18n/useNameList'
import { useInputValue } from '../inputs/useInputValue'
import { changedLines } from './lines'
import type { Payslip } from './payslips'

const day = (instant: string) => localTime(instant).slice(0, 10)

/** "Version: Corrected 4 Feb | Original 28 Jan": one click from the corrected payslip to the first. */
export function VersionSwitch({ payslip, onPick }: { payslip: Payslip; onPick: (version: number) => void }) {
  const { t } = useTranslation()
  const versions = payslip.versions ?? []
  if (versions.length < 2) return null
  return (
    <div className="payslip__versions" role="group" aria-label={t('payslip.version.label')}>
      <span>{t('payslip.version.label')}</span>
      {versions.map((v) => (
        <button
          key={v.version}
          type="button"
          className="payslip__version"
          aria-pressed={v.version === payslip.version}
          onClick={() => onPick(v.version)}
        >
          {t(v.version === 0 ? 'payslip.version.original' : 'payslip.version.corrected', {
            date: formatDayMonth(t, day(v.at)),
          })}
        </button>
      ))}
    </div>
  )
}

/** The lavender line of a month with versions: what changed, in words made from codes. */
export function VersionNote({ payslip }: { payslip: Payslip }) {
  const { t } = useTranslation()
  const names = useNameList()
  const value = useInputValue()
  const versions = payslip.versions ?? []
  const c = payslip.correction
  if (versions.length < 2) return null
  if (!c) {
    return (
      <p className="payslip__compare">
        {t('payslip.originalNote', {
          date: formatDayLongMonth(t, day(versions[versions.length - 1].at)),
          corrected: formatDayLongMonth(t, day(versions[0].at)),
        })}
      </p>
    )
  }
  const changes = names(
    c.changes.map((change) => {
      const item = t(`inputs.item.${change.itemCode}`).toLowerCase()
      if (change.from && change.to)
        return t('payslip.change.CHANGED', {
          item,
          to: value(change.itemCode, change.to),
          from: value(change.itemCode, change.from),
        })
      if (change.to) return t('payslip.change.ADDED', { item, to: value(change.itemCode, change.to) })
      return t('payslip.change.REMOVED', { item, from: value(change.itemCode, change.from ?? '0') })
    }),
  )
  const date = formatDayLongMonth(t, day(c.at))
  const lowered = c.difference.startsWith('-')
  const diff = <MoneyAmount amount={c.difference} sign="difference" />
  const key = lowered ? 'lowered' : c.paidOn ? 'paid' : 'unpaid'
  return (
    <p className="payslip__compare">
      <Trans
        i18nKey={`payslip.corrected.${key}`}
        values={{ date, changes, paidOn: c.paidOn ? formatDayLongMonth(t, c.paidOn) : '' }}
        components={{ diff }}
      />
    </p>
  )
}

/** Every line whose amount moved, with what it was on the version it replaced. */
export function ChangedLines({ payslip }: { payslip: Payslip }) {
  const { t } = useTranslation()
  const language = useLanguage()
  const rows = changedLines(payslip)
  if (rows.length === 0) return null
  const which =
    payslip.previousVersion === 0
      ? t('payslip.which.original')
      : t('payslip.which.correction', { number: payslip.previousVersion })
  const label = (code: string) =>
    code === 'NET_PAY'
      ? t('payslip.netLine')
      : t(code in { CNSS_EMPLOYEE: 1, IRPP: 1, CSS: 1 } ? `explain.rule.${code}` : `inputs.item.${code}`)
  return (
    <div className="why payslip__changed" role="region" aria-label={t('payslip.changedTitle')}>
      {rows.map((row) => (
        <div key={row.code} className="why__row">
          <span>
            {label(row.code)} · {t('payslip.wasOn', { amount: formatMoney(row.was, language), which })}
          </span>
          <MoneyAmount amount={row.by} sign="difference" />
        </div>
      ))}
    </div>
  )
}
