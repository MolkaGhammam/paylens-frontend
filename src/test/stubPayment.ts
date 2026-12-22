import type { Payment } from '../payments/payments'
import type { Run } from '../runs/runs'
import { stubApi } from './stubApi'
import { januaryRun } from './stubRuns'

const leila = { fullName: 'Leila Trabelsi', fullNameAr: 'ليلى الطرابلسي' }

export function januaryPayment({
  file = false,
  paidOn = null,
  missing = false,
}: { file?: boolean; paidOn?: string | null; missing?: boolean } = {}): Payment {
  return {
    transfers: 7,
    total: '12760.198',
    company: { name: 'Medina Co. SARL', rib: '99123000710042026049' },
    missing: missing ? [{ number: '0061', fullName: 'Mehdi Karoui' }] : [],
    file: file ? { name: 'paylens-2027-01-transfers.csv', at: '2027-01-31T08:40:00Z' } : null,
    approvedOn: '2027-01-28',
    today: '2027-02-05',
    paidOn,
  }
}

const approvedJanuary = (paid: boolean): Run => ({
  ...januaryRun(true),
  status: paid ? 'PAID' : 'APPROVED',
  approval: { ...leila, at: '2027-01-28T09:20:00Z' },
})

/** January 2027 approved and not paid; downloading writes the file, paying records the day. */
export function stubJanuaryPayment({ missing = false } = {}) {
  let file = false
  let paidOn: string | null = null
  return stubApi({
    'GET /api/runs/2027-01': () => ({ body: approvedJanuary(paidOn !== null) }),
    'GET /api/runs/2027-01/payment': () => ({ body: januaryPayment({ file, paidOn, missing }) }),
    'GET /api/runs/2027-01/payment/file': () => {
      file = true
      return { body: {} }
    },
    'POST /api/runs/2027-01/payment': (body) => {
      paidOn = (body as { paidOn: string }).paidOn
      return { body: januaryPayment({ file, paidOn }) }
    },
  })
}
