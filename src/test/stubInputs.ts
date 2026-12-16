import type { PayInput, PayItem, PeriodInputs } from '../inputs/inputs'
import { stubApi } from './stubApi'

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

const ORDER = PAY_ITEMS.map((item) => item.code)

/** The inputs API over a copy of the story, so a test can add, change and remove. */
export function stubInputs() {
  const months: Record<string, PeriodInputs> = structuredClone(PERIOD_INPUTS)
  const write = (period: string, number: string, change: (inputs: PayInput[]) => PayInput[]) => {
    const month = months[period]
    month.employees = month.employees.map((e) =>
      e.number === number
        ? {
            ...e,
            inputs: change(e.inputs).sort((a, b) => ORDER.indexOf(a.itemCode) - ORDER.indexOf(b.itemCode)),
          }
        : e,
    )
    return { body: month }
  }
  const routes: Parameters<typeof stubApi>[0] = {
    'GET /api/pay-items': { body: PAY_ITEMS },
    'GET /api/periods/open': { body: { period: '2027-01' } },
  }
  for (const [period, month] of Object.entries(months)) {
    routes[`GET /api/periods/${period}/inputs`] = () => ({ body: month })
    for (const e of month.employees)
      for (const item of ORDER) {
        const path = `/api/periods/${period}/inputs/${e.number}/${item}`
        routes[`PUT ${path}`] = (body) =>
          write(period, e.number, (inputs) => [
            ...inputs.filter((i) => i.itemCode !== item),
            {
              itemCode: item,
              value: Number((body as { value: string }).value).toFixed(
                item === 'OVERTIME' || item === 'UNPAID_ABSENCE' ? 2 : 3,
              ),
            },
          ])
        routes[`DELETE ${path}`] = () =>
          write(period, e.number, (inputs) => inputs.filter((i) => i.itemCode !== item))
      }
  }
  return stubApi(routes)
}
