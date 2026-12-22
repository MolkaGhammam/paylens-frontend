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

const line = (
  code: PayslipLine['code'],
  section: PayslipLine['section'],
  amount: string,
  inputs: Record<string, unknown> = {},
): PayslipLine => ({ code, section, amount, inputs })

const month = (salary: string, to: string, days: number) => ({
  segments: [{ from: '2027-01-01', to, salary, days }],
  daysInMonth: 31,
})

const january = (rest: Pick<Payslip, 'netPay' | 'gross' | 'taxes' | 'comparison' | 'lines'>): Payslip => ({
  ...rest,
  period: '2027-01',
  status: 'APPROVED',
  employerCost: null,
  paidOn: '2027-01-31',
  ruleVersion: '2027.1',
  ruleValidFrom: '2027-01-01',
  calculatedAt: '2027-01-28T09:15:00Z',
})

const css = (annualTaxable: string) => ({ annualTaxable, rate: '0.010000', threshold: '5000.000' })

/** January 2027 as the Phase 2 API returns it: Amira's bonus, and Walid who leaves on 15 January. */
export const JANUARY_PAYSLIPS: Record<'amira' | 'walid', Payslip> = {
  amira: {
    ...january({
      netPay: '2447.226',
      gross: '3500.000',
      taxes: '713.974',
      comparison: { ...NOVEMBER_RAISE, code: 'NET_CHANGE', previousPeriod: '2026-12', difference: '285.342' },
      lines: [
        line('BASE_SALARY', 'EARNINGS', '3000.000', month('3000.000', '2027-01-31', 31)),
        line('BONUS', 'EARNINGS', '500.000', { amount: '500.000' }),
        line('CNSS_EMPLOYEE', 'DEDUCTIONS', '338.800', { base: '3500.000', rate: '0.096800' }),
        line('IRPP', 'DEDUCTIONS', '684.029', {
          ...NOVEMBER_IRPP,
          annualTax: '6569.044000000000',
          regularTax: '535.001',
          oneOffTax: '149.028',
          oneOffItems: ['BONUS'],
        }),
        line('CSS', 'DEDUCTIONS', '29.945', css('30515.200000')),
        line('NET_PAY', 'NET', '2447.226'),
      ],
    }),
    daysPaid: 31,
    daysInPeriod: 31,
  },
  walid: {
    ...january({
      netPay: '757.939',
      gross: '1161.290',
      taxes: '90.938',
      comparison: {
        ...NOVEMBER_RAISE,
        code: 'NET_CHANGE',
        previousPeriod: '2026-12',
        difference: '-1038.766',
      },
      lines: [
        line('BASE_SALARY', 'EARNINGS', '1161.290', month('2400.000', '2027-01-15', 15)),
        line('CNSS_EMPLOYEE', 'DEDUCTIONS', '112.413', { base: '1161.290', rate: '0.096800' }),
        line('IRPP', 'DEDUCTIONS', '81.831', {
          annualAfterCnss: '12586.524',
          professionalExpenses: '1258.652400',
          familyDeduction: '400.000000',
          annualTaxable: '10927.871600',
          annualTax: '981.967900000000',
          brackets: [
            bracket('0.000', '5000.000', '0.000000', '0.000000000'),
            bracket('5000.000', '10000.000', '0.150000', '750.000000000'),
            bracket('10000.000', '20000.000', '0.250000', '231.967900000000'),
          ],
        }),
        line('CSS', 'DEDUCTIONS', '9.107', css('10927.871600')),
        line('SALARY_ADVANCE', 'AFTER_TAX', '-200.000', { amount: '200.000' }),
        line('NET_PAY', 'NET', '757.939'),
      ],
    }),
    daysPaid: 15,
    daysInPeriod: 31,
  },
}

export function stubJanuaryPayslip(who: 'amira' | 'walid') {
  const payslip = JANUARY_PAYSLIPS[who]
  const row: PayslipRow = { ...payslip, netPay: payslip.netPay, paidOn: payslip.paidOn }
  return stubApi({
    'GET /api/me/payslips': { body: [row, ...ROWS] },
    'GET /api/me/payslips/2027-01': { body: payslip },
  })
}

/** Amira's January after correction 1: bonus 700.000 (was 500.000), the original one click away. */
export function amiraCorrected(): Payslip {
  const original = JANUARY_PAYSLIPS.amira
  const was = (l: PayslipLine, amount: string): PayslipLine => ({ ...l, amount, was: l.amount })
  const amounts: Record<string, string> = {
    BONUS: '700.000',
    CNSS_EMPLOYEE: '358.160',
    IRPP: '743.641',
    CSS: '31.752',
    NET_PAY: '2566.447',
  }
  return {
    ...original,
    netPay: '2566.447',
    gross: '3700.000',
    taxes: '775.393',
    paidOn: '2027-02-05',
    paid: true,
    calculatedAt: '2027-02-04T10:10:00Z',
    lines: (original.lines ?? []).map((l) => (amounts[l.code] ? was(l, amounts[l.code]) : l)),
    version: 1,
    versions: [
      { version: 1, at: '2027-02-04T10:20:00Z' },
      { version: 0, at: '2027-01-28T09:20:00Z' },
    ],
    previousVersion: 0,
    correction: {
      number: 1,
      at: '2027-02-04T10:20:00Z',
      changes: [{ itemCode: 'BONUS', from: '500.000', to: '700.000' }],
      difference: '119.221',
      paidOn: '2027-02-05',
    },
    payments: [
      { paidOn: '2027-01-31', amount: '2447.226' },
      { paidOn: '2027-02-05', amount: '119.221' },
    ],
  }
}

/** The month of the original payslip, once corrected: the same lines, no "was". */
export function amiraOriginal(): Payslip {
  return {
    ...JANUARY_PAYSLIPS.amira,
    comparison: null,
    version: 0,
    versions: amiraCorrected().versions,
    previousVersion: null,
    correction: null,
    payments: [{ paidOn: '2027-01-31', amount: '2447.226' }],
  }
}

export function stubCorrectedJanuary() {
  const corrected = amiraCorrected()
  const row: PayslipRow = {
    period: '2027-01',
    status: 'APPROVED',
    netPay: corrected.netPay,
    paidOn: '2027-01-31',
    comparison: corrected.comparison,
    version: 1,
    correctedAt: '2027-02-04T10:20:00Z',
  }
  return stubApi({
    'GET /api/me/payslips': { body: [row, ...ROWS] },
    'GET /api/me/payslips/2027-01': { body: corrected },
    'GET /api/me/payslips/2027-01?version=1': { body: corrected },
    'GET /api/me/payslips/2027-01?version=0': { body: amiraOriginal() },
  })
}
