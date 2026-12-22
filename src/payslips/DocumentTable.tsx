import { useTranslation } from 'react-i18next'
import { MoneyAmount } from '../components/MoneyAmount'
import { formatRate, fractionToPercent } from '../i18n/formatRate'
import { useLanguage } from '../i18n/useLanguage'
import type { PayslipDocument } from './document'
import type { PayslipLine } from './payslips'

interface Row {
  key: string
  base?: string
  rate?: string
  earning?: string
  deduction?: string
  strong?: boolean
}

const EARNINGS = ['BASE_SALARY', 'BONUS', 'OVERTIME', 'UNPAID_ABSENCE']
const positive = (amount: string) => amount.replace(/^-/, '')

/** Earnings, the gross, then the deductions; after-tax items close the list. */
function rowsOf(doc: PayslipDocument): Row[] {
  const rate = (line: PayslipLine) => String(line.inputs.rate)
  const rows: Row[] = doc.lines
    .filter((l) => EARNINGS.includes(l.code))
    .map((l) => ({ key: l.code, earning: l.amount }))
  rows.push({ key: 'GROSS', earning: doc.gross, strong: true })
  for (const l of doc.lines) {
    if (l.code === 'CNSS_EMPLOYEE')
      rows.push({ key: l.code, base: String(l.inputs.base), rate: rate(l), deduction: l.amount })
    if (l.code === 'IRPP') rows.push({ key: l.code, deduction: l.amount })
    if (l.code === 'CSS') rows.push({ key: l.code, rate: rate(l), deduction: l.amount })
  }
  for (const l of doc.lines) {
    if (l.code === 'EXPENSE_REIMBURSEMENT') rows.push({ key: l.code, earning: l.amount })
    if (l.code === 'SALARY_ADVANCE') rows.push({ key: l.code, deduction: positive(l.amount) })
  }
  return rows
}

export function DocumentTable({ doc }: { doc: PayslipDocument }) {
  const { t } = useTranslation()
  const language = useLanguage()
  const money = (amount?: string) => amount && <MoneyAmount amount={amount} />
  const percent = (fraction?: string) =>
    fraction ? `${formatRate(fractionToPercent(fraction), language)}%` : ''
  return (
    <table>
      <thead>
        <tr>
          <th>{t('print.column.item')}</th>
          <th className="sheet__n">{t('print.column.base')}</th>
          <th className="sheet__n">{t('print.column.rate')}</th>
          <th className="sheet__n">{t('print.column.earnings')}</th>
          <th className="sheet__n">{t('print.column.deductions')}</th>
        </tr>
      </thead>
      <tbody>
        {rowsOf(doc).map((row) => (
          <tr key={row.key} className={row.strong ? 'sheet__strong' : undefined}>
            <td>{t(`print.line.${row.key}`)}</td>
            <td className="sheet__n">{money(row.base)}</td>
            <td className="sheet__n">{percent(row.rate)}</td>
            <td className="sheet__n">{money(row.earning)}</td>
            <td className="sheet__n">{money(row.deduction)}</td>
          </tr>
        ))}
        <tr className="sheet__total">
          <td>{t('print.total')}</td>
          <td />
          <td />
          <td className="sheet__n">{money(doc.totalEarnings)}</td>
          <td className="sheet__n">{money(doc.totalDeductions)}</td>
        </tr>
      </tbody>
    </table>
  )
}
