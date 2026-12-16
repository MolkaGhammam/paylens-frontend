import { useApi } from '../useApi'

export type PayslipStatus = 'APPROVED' | 'NOT_READY'

/** The month against the one before, from stored payslips. Salary fields only for a salary change. */
export interface Comparison {
  code: 'SAME_AS_PREVIOUS' | 'SALARY_CHANGE' | 'NET_CHANGE'
  previousPeriod: string
  difference: string
  salaryFrom: string | null
  salaryTo: string | null
  since: string | null
}

/** One month in "My payslips". netPay and paidOn are null until the month is approved. */
export interface PayslipRow {
  period: string
  status: PayslipStatus
  netPay: string | null
  paidOn: string | null
  comparison: Comparison | null
}

/** A stored line. inputs hold exact decimal strings, as saved at calculation time. */
export interface PayslipLine {
  code: 'BASE_SALARY' | 'CNSS_EMPLOYEE' | 'IRPP' | 'CSS' | 'NET_PAY' | 'CNSS_EMPLOYER' | 'EMPLOYER_COST'
  section: 'EARNINGS' | 'DEDUCTIONS' | 'NET' | 'EMPLOYER'
  amount: string
  inputs: Record<string, unknown>
}

/** Only period and status are set while the month is not approved. */
export interface Payslip {
  period: string
  status: PayslipStatus
  netPay: string | null
  gross: string | null
  employerCost: string | null
  taxes: string | null
  paidOn: string | null
  ruleVersion: string | null
  ruleValidFrom: string | null
  calculatedAt: string | null
  comparison: Comparison | null
  lines: PayslipLine[] | null
}

export interface WhyItem {
  code: 'MONTHLY_SALARY' | 'DAYS_WORKED' | 'CNSS_CALC' | 'CNSS_COVERS' | 'IRPP' | 'CSS' | 'ANNUAL_TAXABLE'
  amount?: string
  /** For CNSS_CALC: the base amount and the rate as a fraction ("0.096800"). */
  base?: string
  rate?: string
  /** For DAYS_WORKED: a code, not text. */
  valueCode?: 'FULL_MONTH'
}

export interface Bracket {
  from: string
  /** Missing for the top bracket. */
  to?: string
  rate: string
  tax: string
}

export interface ExplainRow {
  code:
    | 'MONTHLY_SALARY'
    | 'BASE'
    | 'RATE'
    | 'ANNUAL_AFTER_CNSS'
    | 'PROFESSIONAL_EXPENSES'
    | 'FAMILY_DEDUCTION'
    | 'ANNUAL_TAXABLE'
    | 'THRESHOLD'
    | 'ANNUAL_TAX'
    | 'THIS_MONTH'
  amount?: string
  /** A fraction, as stored ("0.096800"). */
  rate?: string
  deduction?: boolean
}

/** One rule as it was applied: its stored inputs, ready to show next to the formula in words. */
export interface Explanation {
  rule: 'BASE_SALARY' | 'CNSS_EMPLOYEE' | 'IRPP' | 'CSS'
  rows: ExplainRow[]
  /** IRPP only: the yearly scale, then the rows that follow from it. */
  brackets?: Bracket[]
  after?: ExplainRow[]
}

export interface PayslipStep {
  code: 'GROSS' | 'CNSS_EMPLOYEE' | 'TAXES'
  kind: 'EARNING' | 'DEDUCTION'
  amount: string
  why: WhyItem[]
  explain: Explanation[]
}

export const useMyPayslips = () => useApi<PayslipRow[]>('/api/me/payslips')

export const useMyPayslip = (period: string) =>
  useApi<Payslip>(`/api/me/payslips/${encodeURIComponent(period)}`)

/**
 * The three steps the payslip screen shows, read from the stored lines. Every amount comes from
 * the API; nothing is added or recalculated here.
 */
export function stepsOf(payslip: Payslip): PayslipStep[] {
  const lines = payslip.lines ?? []
  const line = (code: PayslipLine['code']) => lines.find((l) => l.code === code)
  const base = line('BASE_SALARY')
  const cnss = line('CNSS_EMPLOYEE')
  const irpp = line('IRPP')
  const css = line('CSS')
  if (!base || !cnss || !irpp || !css || !payslip.taxes) return []
  const input = (l: PayslipLine, key: string) => String(l.inputs[key])
  return [
    {
      code: 'GROSS',
      kind: 'EARNING',
      amount: base.amount,
      why: [
        { code: 'MONTHLY_SALARY', amount: base.amount },
        { code: 'DAYS_WORKED', valueCode: 'FULL_MONTH' },
      ],
      explain: [{ rule: 'BASE_SALARY', rows: [{ code: 'MONTHLY_SALARY', amount: base.amount }] }],
    },
    {
      code: 'CNSS_EMPLOYEE',
      kind: 'DEDUCTION',
      amount: cnss.amount,
      why: [
        {
          code: 'CNSS_CALC',
          base: String(cnss.inputs.base),
          rate: String(cnss.inputs.rate),
          amount: cnss.amount,
        },
        { code: 'CNSS_COVERS' },
      ],
      explain: [
        {
          rule: 'CNSS_EMPLOYEE',
          rows: [
            { code: 'BASE', amount: input(cnss, 'base') },
            { code: 'RATE', rate: input(cnss, 'rate') },
            { code: 'THIS_MONTH', amount: cnss.amount },
          ],
        },
      ],
    },
    {
      code: 'TAXES',
      kind: 'DEDUCTION',
      amount: payslip.taxes,
      why: [
        { code: 'IRPP', amount: irpp.amount },
        { code: 'CSS', amount: css.amount },
        { code: 'ANNUAL_TAXABLE', amount: input(irpp, 'annualTaxable') },
      ],
      explain: [
        {
          rule: 'IRPP',
          rows: [
            { code: 'ANNUAL_AFTER_CNSS', amount: input(irpp, 'annualAfterCnss') },
            { code: 'PROFESSIONAL_EXPENSES', amount: input(irpp, 'professionalExpenses'), deduction: true },
            { code: 'FAMILY_DEDUCTION', amount: input(irpp, 'familyDeduction'), deduction: true },
            { code: 'ANNUAL_TAXABLE', amount: input(irpp, 'annualTaxable') },
          ],
          brackets: irpp.inputs.brackets as Bracket[],
          after: [
            { code: 'ANNUAL_TAX', amount: input(irpp, 'annualTax') },
            { code: 'THIS_MONTH', amount: irpp.amount },
          ],
        },
        {
          rule: 'CSS',
          rows: [
            { code: 'ANNUAL_TAXABLE', amount: input(css, 'annualTaxable') },
            { code: 'THRESHOLD', amount: input(css, 'threshold') },
            { code: 'RATE', rate: input(css, 'rate') },
            { code: 'THIS_MONTH', amount: css.amount },
          ],
        },
      ],
    },
  ]
}
