import type { Payslip, PayslipLine, PayslipRow } from '../payslips/payslips'
import { stubApi } from './stubApi'

const ROWS: PayslipRow[] = [
  { period: '2026-12', status: 'NOT_READY', netPay: null, paidOn: null },
  { period: '2026-11', status: 'APPROVED', netPay: '2161.884', paidOn: '2026-11-30' },
  { period: '2026-10', status: 'APPROVED', netPay: '2037.628', paidOn: '2026-10-31' },
]

function lines(gross: string, cnss: string, irpp: string, css: string, net: string, annualTaxable: string) {
  const line = (
    code: PayslipLine['code'],
    section: PayslipLine['section'],
    amount: string,
    inputs: Record<string, unknown> = {},
  ): PayslipLine => ({ code, section, amount, inputs })
  return [
    line('BASE_SALARY', 'EARNINGS', gross),
    line('CNSS_EMPLOYEE', 'DEDUCTIONS', cnss, { base: gross, rate: '0.096800' }),
    line('IRPP', 'DEDUCTIONS', irpp, { annualTaxable }),
    line('CSS', 'DEDUCTIONS', css, { annualTaxable, rate: '0.005000', threshold: '5000.000' }),
    line('NET_PAY', 'NET', net),
  ]
}

const approved = (period: string, rest: Omit<Payslip, 'period' | 'status' | 'ruleVersion'>): Payslip => ({
  period,
  status: 'APPROVED',
  ruleVersion: '2026.1',
  ...rest,
})

const notReady = (period: string): Payslip => ({
  period,
  status: 'NOT_READY',
  netPay: null,
  gross: null,
  employerCost: null,
  taxes: null,
  paidOn: null,
  ruleVersion: null,
  calculatedAt: null,
  lines: null,
})

/** Amira's payslips as /api/me/payslips returns them: October and November approved. */
export const AMIRA_PAYSLIPS: Record<string, Payslip> = {
  '2026-12': notReady('2026-12'),
  '2026-11': approved('2026-11', {
    netPay: '2161.884',
    gross: '3000.000',
    employerCost: '3512.100',
    taxes: '547.716',
    paidOn: '2026-11-30',
    calculatedAt: '2026-11-26T10:30:00Z',
    lines: lines('3000.000', '290.400', '535.001', '12.715', '2161.884', '30515.200000'),
  }),
  '2026-10': approved('2026-10', {
    netPay: '2037.628',
    gross: '2800.000',
    employerCost: '3277.960',
    taxes: '491.332',
    paidOn: '2026-10-31',
    calculatedAt: '2026-10-27T14:05:00Z',
    lines: lines('2800.000', '271.040', '479.521', '11.811', '2037.628', '28347.520000'),
  }),
}

export function stubPayslips() {
  return stubApi({
    'GET /api/me/payslips': { body: ROWS },
    ...Object.fromEntries(
      Object.entries(AMIRA_PAYSLIPS).map(([period, body]) => [`GET /api/me/payslips/${period}`, { body }]),
    ),
    'GET /api/me/payslips/2025-01': { status: 404, body: { code: 'PAYSLIP_NOT_FOUND' } },
  })
}
