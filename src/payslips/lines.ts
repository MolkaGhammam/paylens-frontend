import type { ExplainRow, Payslip, PayslipLine, Segment, WhyItem } from './payslips'

const positive = (amount: string) => amount.replace(/^-/, '')

function baseWhy(payslip: Payslip, base: PayslipLine): WhyItem[] {
  const segments = base.inputs.segments as Segment[] | undefined
  const { daysPaid, daysInPeriod } = payslip
  const partial = daysPaid !== undefined && daysInPeriod !== undefined && daysPaid < daysInPeriod
  if (!segments || (!partial && segments.length < 2))
    return [
      { code: 'MONTHLY_SALARY', amount: base.amount },
      { code: 'DAYS_WORKED', valueCode: 'FULL_MONTH' },
    ]
  const plain = { paid: String(daysPaid), days: String(daysInPeriod) }
  return [
    { code: 'BASE_SALARY', amount: base.amount },
    { code: partial ? 'DAYS_PAID' : 'SEGMENTS', quiet: true, segments, plain },
  ]
}

function inputWhy(line: PayslipLine): WhyItem[] {
  const input = (key: string) => String(line.inputs[key])
  const amount = positive(line.amount)
  if (line.code === 'BONUS') return [{ code: 'BONUS', amount: line.amount }]
  if (line.code === 'OVERTIME')
    return [
      { code: 'OVERTIME', amount: line.amount },
      {
        code: 'OVERTIME_CALC',
        quiet: true,
        quantities: { hours: input('hours'), hoursPerMonth: input('hoursPerMonth'), factor: input('factor') },
        money: { salary: input('salary'), amount },
      },
    ]
  if (line.code === 'UNPAID_ABSENCE')
    return [
      { code: 'UNPAID_ABSENCE', amount: line.amount },
      {
        code: 'ABSENCE_CALC',
        quiet: true,
        quantities: { days: input('days'), daysPerMonth: input('daysPerMonth') },
        money: { salary: input('salary'), amount },
      },
    ]
  return []
}

/** Base salary (with the days paid when the month was cut), then bonus, overtime and absence. */
export function grossWhy(payslip: Payslip, lines: PayslipLine[]): WhyItem[] {
  const base = lines.find((l) => l.code === 'BASE_SALARY')
  if (!base) return []
  return [...baseWhy(payslip, base), ...lines.flatMap(inputWhy)]
}

/** With a one-off, the month's IRPP is the tax on the salary plus the tax on the one-off. */
export function irppSplit(irpp: PayslipLine): WhyItem[] {
  const oneOff = irpp.inputs.oneOffTax as string | undefined
  if (!oneOff) return []
  return [
    {
      code: 'IRPP_SPLIT',
      quiet: true,
      money: { regular: String(irpp.inputs.regularTax), oneOff: positive(oneOff) },
      plain: { context: oneOff.startsWith('-') ? 'less' : '' },
      items: irpp.inputs.oneOffItems as PayslipLine['code'][],
    },
  ]
}

export function irppSplitRows(irpp: PayslipLine): ExplainRow[] {
  const oneOff = irpp.inputs.oneOffTax as string | undefined
  if (!oneOff) return []
  return [
    { code: 'REGULAR_TAX', amount: String(irpp.inputs.regularTax) },
    { code: 'ONE_OFF_TAX', amount: oneOff },
  ]
}

/** Expense reimbursement and salary advance: paid or taken back after tax. */
export const afterTaxOf = (payslip: Payslip) => (payslip.lines ?? []).filter((l) => l.section === 'AFTER_TAX')

const millimes = (amount: string) => {
  const negative = amount.startsWith('-')
  const [whole, decimals = ''] = amount.replace('-', '').split('.')
  const value = BigInt(whole + decimals.padEnd(3, '0').slice(0, 3))
  return negative ? -value : value
}

/** now minus was, both exact 3-decimal strings: no float touches an amount. */
export function difference(now: string, was: string): string {
  const d = millimes(now) - millimes(was)
  const digits = (d < 0n ? -d : d).toString().padStart(4, '0')
  return `${d < 0n ? '-' : ''}${digits.slice(0, -3)}.${digits.slice(-3)}`
}

const SHOWN_CHANGES: PayslipLine['code'][] = [
  'BONUS',
  'OVERTIME',
  'UNPAID_ABSENCE',
  'EXPENSE_REIMBURSEMENT',
  'SALARY_ADVANCE',
  'CNSS_EMPLOYEE',
  'IRPP',
  'CSS',
  'NET_PAY',
]

/** The lines whose amount moved since the version this one replaced, as the API stored them. */
export function changedLines(payslip: Payslip): (PayslipLine & { was: string; by: string })[] {
  return (payslip.lines ?? [])
    .filter((l) => l.was && SHOWN_CHANGES.includes(l.code))
    .map((l) => ({ ...l, was: l.was!, by: difference(l.amount, l.was!) }))
}
