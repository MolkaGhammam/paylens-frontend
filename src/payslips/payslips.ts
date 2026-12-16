import { useApi } from '../useApi'

export type PayslipStatus = 'APPROVED' | 'NOT_READY'

/** One month in "My payslips". netPay and paidOn are null until the month is approved. */
export interface PayslipRow {
  period: string
  status: PayslipStatus
  netPay: string | null
  paidOn: string | null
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
  calculatedAt: string | null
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

export interface PayslipStep {
  code: 'GROSS' | 'CNSS_EMPLOYEE' | 'TAXES'
  kind: 'EARNING' | 'DEDUCTION'
  amount: string
  why: WhyItem[]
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
  return [
    {
      code: 'GROSS',
      kind: 'EARNING',
      amount: base.amount,
      why: [
        { code: 'MONTHLY_SALARY', amount: base.amount },
        { code: 'DAYS_WORKED', valueCode: 'FULL_MONTH' },
      ],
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
    },
    {
      code: 'TAXES',
      kind: 'DEDUCTION',
      amount: payslip.taxes,
      why: [
        { code: 'IRPP', amount: irpp.amount },
        { code: 'CSS', amount: css.amount },
        { code: 'ANNUAL_TAXABLE', amount: String(irpp.inputs.annualTaxable) },
      ],
    },
  ]
}
