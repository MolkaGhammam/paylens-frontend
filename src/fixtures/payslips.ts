import { AMIRA_NOVEMBER_NET, AMIRA_OCTOBER_NET, RULE_VERSION } from './storyline'

/**
 * Amira's payslips, shaped like the future API response (US-06, US-07, US-09).
 * Codes say what a line is; the frontend owns the words. Amounts are decimal strings.
 * Nothing here is calculated in the browser: these are the stored results.
 */

/** One row inside a "Why?" panel. */
export interface WhyItem {
  code: 'MONTHLY_SALARY' | 'DAYS_WORKED' | 'CNSS_CALC' | 'CNSS_COVERS' | 'IRPP' | 'CSS' | 'ANNUAL_TAXABLE'
  amount?: string
  /** For CNSS_CALC: the base amount and the rate in percent. */
  base?: string
  rate?: string
  /** For DAYS_WORKED: a code, not text. */
  valueCode?: 'FULL_MONTH'
}

export interface PayslipStep {
  code: 'GROSS' | 'CNSS_EMPLOYEE' | 'TAXES'
  kind: 'EARNING' | 'DEDUCTION'
  amount: string
  why: WhyItem[]
}

export type Comparison =
  | { code: 'NONE' }
  | { code: 'SAME_AS_PREVIOUS'; previousPeriod: string }
  | {
      code: 'SALARY_RAISE'
      previousPeriod: string
      /** Net pay difference with the previous month, signed. */
      difference: string
      salaryFrom: string
      salaryTo: string
      since: string
    }

export interface Payslip {
  period: string
  status: 'APPROVED' | 'NOT_READY'
  netPay?: string
  paidOn?: string
  comparison: Comparison
  steps: PayslipStep[]
  rule?: { version: string; calculatedAt: string }
}

function steps(gross: string, cnss: string, irpp: string, css: string, taxable: string, tax: string): PayslipStep[] {
  return [
    {
      code: 'GROSS',
      kind: 'EARNING',
      amount: gross,
      why: [
        { code: 'MONTHLY_SALARY', amount: gross },
        { code: 'DAYS_WORKED', valueCode: 'FULL_MONTH' },
      ],
    },
    {
      code: 'CNSS_EMPLOYEE',
      kind: 'DEDUCTION',
      amount: cnss,
      why: [{ code: 'CNSS_CALC', base: gross, rate: '9.68', amount: cnss }, { code: 'CNSS_COVERS' }],
    },
    {
      code: 'TAXES',
      kind: 'DEDUCTION',
      amount: tax,
      why: [
        { code: 'IRPP', amount: irpp },
        { code: 'CSS', amount: css },
        { code: 'ANNUAL_TAXABLE', amount: taxable },
      ],
    },
  ]
}

export const AMIRA_PAYSLIPS: Payslip[] = [
  {
    period: '2026-12',
    status: 'NOT_READY',
    comparison: { code: 'NONE' },
    steps: [],
  },
  {
    period: '2026-11',
    status: 'APPROVED',
    netPay: AMIRA_NOVEMBER_NET,
    paidOn: '2026-11-30',
    comparison: {
      code: 'SALARY_RAISE',
      previousPeriod: '2026-10',
      difference: '124.256',
      salaryFrom: '2800.000',
      salaryTo: '3000.000',
      since: '2026-11-01',
    },
    steps: steps('3000.000', '290.400', '535.001', '12.715', '30515.200', '547.716'),
    rule: { version: RULE_VERSION, calculatedAt: '2026-11-26T11:30:00' },
  },
  {
    period: '2026-10',
    status: 'APPROVED',
    netPay: AMIRA_OCTOBER_NET,
    paidOn: '2026-10-31',
    comparison: { code: 'SAME_AS_PREVIOUS', previousPeriod: '2026-09' },
    steps: steps('2800.000', '271.040', '479.521', '11.811', '28347.520', '491.332'),
    rule: { version: RULE_VERSION, calculatedAt: '2026-10-27T15:05:00' },
  },
  {
    period: '2026-09',
    status: 'APPROVED',
    netPay: AMIRA_OCTOBER_NET,
    paidOn: '2026-09-30',
    comparison: { code: 'NONE' },
    steps: steps('2800.000', '271.040', '479.521', '11.811', '28347.520', '491.332'),
    rule: { version: RULE_VERSION, calculatedAt: '2026-09-28T14:40:00' },
  },
]

export function payslipFor(period: string): Payslip | undefined {
  return AMIRA_PAYSLIPS.find((payslip) => payslip.period === period)
}
