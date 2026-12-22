import type { ItemCode } from '../inputs/inputs'
import { useApi } from '../useApi'
import { grossWhy, irppSplit, irppSplitRows } from './lines'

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
  /** False while the month is approved but not paid yet: paidOn is then the pay day. */
  paid?: boolean | null
  /** Phase 3: the latest approved version (0 is the original) and when it was approved. */
  version?: number
  correctedAt?: string | null
}

/** A stored line. inputs hold exact decimal strings, as saved at calculation time. */
export interface PayslipLine {
  code:
    | 'BASE_SALARY'
    | 'BONUS'
    | 'OVERTIME'
    | 'UNPAID_ABSENCE'
    | 'CNSS_EMPLOYEE'
    | 'IRPP'
    | 'CSS'
    | 'EXPENSE_REIMBURSEMENT'
    | 'SALARY_ADVANCE'
    | 'NET_PAY'
    | 'CNSS_EMPLOYER'
    | 'EMPLOYER_COST'
  section: 'EARNINGS' | 'DEDUCTIONS' | 'AFTER_TAX' | 'NET' | 'EMPLOYER'
  /** Signed: unpaid absence and salary advance are negative. */
  amount: string
  inputs: Record<string, unknown>
  /** Phase 3: the amount on the version this one replaced, only when it differs. */
  was?: string | null
}

/** A version of the month, newest first; at is when it was approved. */
export interface PayslipVersion {
  version: number
  at: string
}

/** What a correction changed for this person: codes, never the reason. */
export interface PayslipCorrection {
  number: number
  at: string
  changes: { itemCode: ItemCode; from: string | null; to: string | null }[]
  /** What was paid on top; negative when the payslip went down. */
  difference: string
  paidOn: string | null
}

/** One transfer of the month: the original net, then each positive difference. */
export interface PayslipPayment {
  paidOn: string | null
  amount: string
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
  /** False while the month is approved but not paid yet: paidOn is then the pay day. */
  paid?: boolean | null
  ruleVersion: string | null
  ruleValidFrom: string | null
  calculatedAt: string | null
  comparison: Comparison | null
  lines: PayslipLine[] | null
  /** Phase 2: calendar days employed in the month, and days in the month. */
  daysPaid?: number
  daysInPeriod?: number
  /** Phase 3 */
  version?: number
  versions?: PayslipVersion[]
  correction?: PayslipCorrection | null
  previousVersion?: number | null
  payments?: PayslipPayment[]
}

/** One salary over part of the month, as stored on BASE_SALARY. */
export interface Segment {
  from: string
  to: string
  salary: string
  days: number
}

export interface WhyItem {
  code:
    | 'MONTHLY_SALARY'
    | 'DAYS_WORKED'
    | 'BASE_SALARY'
    | 'DAYS_PAID'
    | 'SEGMENTS'
    | 'BONUS'
    | 'OVERTIME'
    | 'OVERTIME_CALC'
    | 'UNPAID_ABSENCE'
    | 'ABSENCE_CALC'
    | 'CNSS_CALC'
    | 'CNSS_COVERS'
    | 'IRPP'
    | 'IRPP_SPLIT'
    | 'CSS'
    | 'ANNUAL_TAXABLE'
  amount?: string
  /** A smaller grey line that explains the one above. */
  quiet?: boolean
  /** Sentence values: money gets 3 decimals, quantities up to 2, the rest is shown as is. */
  money?: Record<string, string>
  quantities?: Record<string, string>
  plain?: Record<string, string>
  segments?: Segment[]
  /** IRPP_SPLIT: the one-off lines the tax was split for. */
  items?: PayslipLine['code'][]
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
    | 'REGULAR_TAX'
    | 'ONE_OFF_TAX'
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
  /** The formula in words, when it differs from the rule's usual one. */
  formula?: 'IRPP_ONE_OFF'
}

export interface PayslipStep {
  code: 'GROSS' | 'CNSS_EMPLOYEE' | 'TAXES'
  kind: 'EARNING' | 'DEDUCTION'
  amount: string
  why: WhyItem[]
  explain: Explanation[]
}

export const useMyPayslips = () => useApi<PayslipRow[]>('/api/me/payslips')

/** version is null for the latest approved one. */
export const useMyPayslip = (period: string, version?: number | null) =>
  useApi<Payslip>(
    `/api/me/payslips/${encodeURIComponent(period)}${version == null ? '' : `?version=${version}`}`,
  )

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
      amount: payslip.gross ?? base.amount,
      why: grossWhy(payslip, lines),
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
        ...irppSplit(irpp),
        {
          code: 'CSS',
          amount: css.amount,
          rate: input(css, 'rate'),
          plain: { version: payslip.ruleVersion ?? '' },
        },
        { code: 'ANNUAL_TAXABLE', amount: input(irpp, 'annualTaxable'), quiet: true },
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
            ...irppSplitRows(irpp),
            { code: 'THIS_MONTH', amount: irpp.amount },
          ],
          formula: irpp.inputs.oneOffTax ? 'IRPP_ONE_OFF' : undefined,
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
