import type { Comparison, Payslip, PayslipLine, PayslipRow } from '../payslips/payslips'
import { stubApi } from './stubApi'

/** November against October: Karim raised Amira from 2,800.000 to 3,000.000 on 1 November. */
const NOVEMBER_RAISE: Comparison = {
  code: 'SALARY_CHANGE',
  previousPeriod: '2026-10',
  difference: '124.256',
  salaryFrom: '2800.000',
  salaryTo: '3000.000',
  since: '2026-11-01',
}

const ROWS: PayslipRow[] = [
  { period: '2026-12', status: 'NOT_READY', netPay: null, paidOn: null, comparison: null },
  {
    period: '2026-11',
    status: 'APPROVED',
    netPay: '2161.884',
    paidOn: '2026-11-30',
    comparison: NOVEMBER_RAISE,
  },
  { period: '2026-10', status: 'APPROVED', netPay: '2037.628', paidOn: '2026-10-31', comparison: null },
]

const bracket = (from: string, to: string, rate: string, tax: string) => ({ from, to, rate, tax })

/** Amira's November income tax, as stored at calculation time. */
const NOVEMBER_IRPP = {
  annualAfterCnss: '32515.200',
  professionalExpenses: '2000.000000',
  familyDeduction: '0.000000',
  annualTaxable: '30515.200000',
  annualTax: '6420.016000000000',
  brackets: [
    bracket('0.000', '5000.000', '0.000000', '0.000000000'),
    bracket('5000.000', '10000.000', '0.150000', '750.000000000'),
    bracket('10000.000', '20000.000', '0.250000', '2500.000000000'),
    bracket('20000.000', '30000.000', '0.300000', '3000.000000000'),
    bracket('30000.000', '40000.000', '0.330000', '170.016000000000'),
  ],
}

const OCTOBER_IRPP = {
  annualAfterCnss: '30347.520',
  professionalExpenses: '2000.000000',
  familyDeduction: '0.000000',
  annualTaxable: '28347.520000',
  annualTax: '5754.256000000000',
  brackets: [
    ...NOVEMBER_IRPP.brackets.slice(0, 3),
    bracket('20000.000', '30000.000', '0.300000', '2504.256000000000'),
  ],
}

function lines(
  gross: string,
  cnss: string,
  irpp: string,
  css: string,
  net: string,
  irppInputs: typeof NOVEMBER_IRPP,
) {
  const annualTaxable = irppInputs.annualTaxable
  const line = (
    code: PayslipLine['code'],
    section: PayslipLine['section'],
    amount: string,
    inputs: Record<string, unknown> = {},
  ): PayslipLine => ({ code, section, amount, inputs })
  return [
    line('BASE_SALARY', 'EARNINGS', gross),
    line('CNSS_EMPLOYEE', 'DEDUCTIONS', cnss, { base: gross, rate: '0.096800' }),
    line('IRPP', 'DEDUCTIONS', irpp, irppInputs),
    line('CSS', 'DEDUCTIONS', css, { annualTaxable, rate: '0.005000', threshold: '5000.000' }),
    line('NET_PAY', 'NET', net),
  ]
}

const approved = (
  period: string,
  rest: Omit<Payslip, 'period' | 'status' | 'ruleVersion' | 'ruleValidFrom'>,
): Payslip => ({
  period,
  status: 'APPROVED',
  ruleVersion: '2026.1',
  ruleValidFrom: '2026-01-01',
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
  ruleValidFrom: null,
  calculatedAt: null,
  comparison: null,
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
    comparison: NOVEMBER_RAISE,
    lines: lines('3000.000', '290.400', '535.001', '12.715', '2161.884', NOVEMBER_IRPP),
  }),
  '2026-10': approved('2026-10', {
    netPay: '2037.628',
    gross: '2800.000',
    employerCost: '3277.960',
    taxes: '491.332',
    paidOn: '2026-10-31',
    calculatedAt: '2026-10-27T14:05:00Z',
    comparison: null,
    lines: lines('2800.000', '271.040', '479.521', '11.811', '2037.628', OCTOBER_IRPP),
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
