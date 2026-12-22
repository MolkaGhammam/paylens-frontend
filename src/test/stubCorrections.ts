import type { Correction, CorrectionStatus } from '../corrections/corrections'
import type { Payment } from '../payments/payments'
import type { PayslipDocument } from '../payslips/document'
import type { PayslipLine } from '../payslips/payslips'
import { stubApi } from './stubApi'
import { januaryRun } from './stubRuns'

const BASE = '/api/runs/2027-01/corrections/1'
const leila = { fullName: 'Leila Trabelsi', fullNameAr: 'ليلى الطرابلسي' }

/** Correction 1 of January as the API returns it at each status. */
export function correctionOne(status: CorrectionStatus, changed = 2): Correction {
  const calculated = status !== 'DRAFT'
  return {
    period: '2027-01',
    number: 1,
    status,
    reason: 'Amira bonus and Youssef overtime typed wrong',
    ruleVersion: '2027.1',
    employees: [
      { number: '0042', fullName: 'Amira Ben Salah', changed: changed > 0 },
      { number: '0017', fullName: 'Youssef Gharbi', changed: changed > 1 },
    ],
    totals: calculated ? { net: '209.498', employerCost: '411.434' } : null,
    lines: calculated
      ? [
          {
            number: '0042',
            fullName: 'Amira Ben Salah',
            changes: [{ itemCode: 'BONUS', from: '500.000', to: '700.000' }],
            difference: '119.221',
          },
          {
            number: '0017',
            fullName: 'Youssef Gharbi',
            changes: [{ itemCode: 'OVERTIME', from: '10.00', to: '16.00' }],
            difference: '90.277',
          },
        ]
      : [],
    approval: status === 'APPROVED' || status === 'PAID' ? { ...leila, at: '2027-02-04T10:20:00Z' } : null,
    periodNet: status === 'APPROVED' || status === 'PAID' ? '12969.696' : null,
    paidOn: status === 'PAID' ? '2027-02-05' : null,
  }
}

export function correctionPayment(file = false, paidOn: string | null = null): Payment {
  return {
    transfers: 2,
    total: '209.498',
    company: { name: 'Medina Co. SARL', rib: '99123000710042026049' },
    missing: [],
    file: file ? { name: 'paylens-2027-01-c1-transfers.csv', at: '2027-02-04T10:40:00Z' } : null,
    approvedOn: '2027-02-04',
    today: '2027-02-05',
    paidOn,
  }
}

/** January approved, then correction 1 from the given status; each action moves it on. */
export function stubCorrection(from: CorrectionStatus | 'NONE', { noChange = false } = {}) {
  let status = from
  let file = false
  let paidOn: string | null = null
  return stubApi({
    'GET /api/runs/2027-01': { body: { ...januaryRun(true), status: 'APPROVED', corrections: [] } },
    'POST /api/runs/2027-01/corrections': () => {
      status = 'DRAFT'
      return { status: 201, body: correctionOne('DRAFT', 0) }
    },
    [`GET ${BASE}`]: () =>
      status === 'NONE' ? { status: 404, body: { code: 'RUN_NOT_FOUND' } } : { body: correctionOne(status) },
    [`POST ${BASE}/calculate`]: () => {
      if (noChange) return { status: 409, body: { code: 'CORRECTION_NO_CHANGE' } }
      status = 'CALCULATED'
      return { body: correctionOne(status) }
    },
    [`POST ${BASE}/approve`]: () => {
      status = 'APPROVED'
      return { body: correctionOne(status) }
    },
    [`GET ${BASE}/payment`]: () => ({ body: correctionPayment(file, paidOn) }),
    [`GET ${BASE}/payment/file`]: () => {
      file = true
      return { body: {} }
    },
    [`POST ${BASE}/payment`]: (body) => {
      paidOn = (body as { paidOn: string }).paidOn
      status = 'PAID'
      return { body: correctionPayment(true, paidOn) }
    },
  })
}

const line = (code: PayslipLine['code'], section: PayslipLine['section'], amount: string, inputs = {}) => ({
  code,
  section,
  amount,
  inputs,
})

/** Amira's January payslip as a document: correction 1 (bonus 700) or the original (bonus 500). */
export function amiraDocument(corrected = true): PayslipDocument {
  const [bonus, gross, cnss, irpp, css, deductions, net, employer, cost] = corrected
    ? ['700.000', '3700.000', '358.160', '743.641', '31.752', '1133.553', '2566.447', '631.590', '4331.590']
    : ['500.000', '3500.000', '338.800', '684.029', '29.945', '1052.774', '2447.226', '597.450', '4097.450']
  return {
    period: '2027-01',
    version: corrected ? 1 : 0,
    versions: [
      { version: 0, at: '2027-01-28T09:20:00Z' },
      { version: 1, at: '2027-02-04T10:20:00Z' },
    ],
    replaces: corrected ? '2027-01-28' : null,
    company: {
      name: 'Medina Co. SARL',
      address: 'Rue Hédi Zarrouk, 2026 Sidi Bou Said',
      cnssNumber: '0123456-78',
      taxId: '1234567/A/M/000',
    },
    employee: {
      number: '0042',
      fullName: 'Amira Ben Salah',
      jobTitle: 'Comptable',
      familySituation: 'SINGLE',
      children: 0,
      ribEnd: '4260',
    },
    daysPaid: 31,
    daysInPeriod: 31,
    lines: [
      line('BASE_SALARY', 'EARNINGS', '3000.000'),
      line('BONUS', 'EARNINGS', bonus),
      line('CNSS_EMPLOYEE', 'DEDUCTIONS', cnss, { base: gross, rate: '0.096800' }),
      line('IRPP', 'DEDUCTIONS', irpp),
      line('CSS', 'DEDUCTIONS', css, { rate: '0.010000' }),
      line('NET_PAY', 'NET', net),
      line('CNSS_EMPLOYER', 'EMPLOYER', employer, { rate: '0.170700' }),
      line('EMPLOYER_COST', 'EMPLOYER', cost),
    ],
    gross,
    totalEarnings: gross,
    totalDeductions: deductions,
    netPay: net,
    employerCost: cost,
    payments: corrected
      ? [
          { paidOn: '2027-01-31', amount: '2447.226' },
          { paidOn: '2027-02-05', amount: '119.221' },
        ]
      : [{ paidOn: '2027-01-31', amount: '2447.226' }],
    ruleVersion: '2027.1',
    calculatedAt: corrected ? '2027-02-04T10:10:00Z' : '2027-01-28T09:15:00Z',
  }
}

export function stubDocument() {
  return stubApi({
    'GET /api/me/payslips/2027-01/document': { body: amiraDocument() },
    'GET /api/me/payslips/2027-01/document?version=1': { body: amiraDocument() },
    'GET /api/me/payslips/2027-01/document?version=0': { body: amiraDocument(false) },
    'GET /api/me/payslips/2026-02/document': { status: 404, body: { code: 'PAYSLIP_NOT_FOUND' } },
  })
}
