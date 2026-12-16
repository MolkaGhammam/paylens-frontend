import type { PayItem, PeriodInputs } from '../inputs/inputs'

export const PAY_ITEMS: PayItem[] = [
  { code: 'BONUS', unit: 'AMOUNT' },
  { code: 'OVERTIME', unit: 'HOURS' },
  { code: 'UNPAID_ABSENCE', unit: 'DAYS' },
  { code: 'EXPENSE_REIMBURSEMENT', unit: 'AMOUNT' },
  { code: 'SALARY_ADVANCE', unit: 'AMOUNT' },
]

const person = (number: string, fullName: string, extra: Partial<PeriodInputs['employees'][0]> = {}) => ({
  number,
  fullName,
  joinedOn: null,
  leavesOn: null,
  inputs: [],
  ...extra,
})

/** January 2027 of the demo story, as HR enters it; December 2026 is approved. */
export const PERIOD_INPUTS: Record<string, PeriodInputs> = {
  '2027-01': {
    period: '2027-01',
    locked: false,
    employees: [
      person('0008', 'Hichem Jaziri', { inputs: [{ itemCode: 'EXPENSE_REIMBURSEMENT', value: '120.000' }] }),
      person('0017', 'Youssef Gharbi', { inputs: [{ itemCode: 'OVERTIME', value: '10.00' }] }),
      person('0023', 'Walid Chaabane', {
        leavesOn: '2027-01-15',
        inputs: [{ itemCode: 'SALARY_ADVANCE', value: '200.000' }],
      }),
      person('0031', 'Sarra Mejri', { inputs: [{ itemCode: 'UNPAID_ABSENCE', value: '2.00' }] }),
      person('0042', 'Amira Ben Salah', { inputs: [{ itemCode: 'BONUS', value: '500.000' }] }),
      person('0055', 'Nour Ayari'),
      person('0061', 'Mehdi Karoui', { joinedOn: '2027-01-01' }),
    ],
  },
  '2026-12': {
    period: '2026-12',
    locked: true,
    employees: [
      person('0008', 'Hichem Jaziri'),
      person('0017', 'Youssef Gharbi'),
      person('0023', 'Walid Chaabane'),
      person('0031', 'Sarra Mejri'),
      person('0042', 'Amira Ben Salah'),
      person('0055', 'Nour Ayari'),
    ],
  },
}
