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

/** January approved with correction 1 open for Youssef and Amira; saving moves the value, not "was". */
export function stubCorrectionInputs() {
  const month: PeriodInputs = structuredClone(PERIOD_INPUTS['2027-01'])
  month.locked = true
  const row = (number: string, fullName: string, itemCode: 'OVERTIME' | 'BONUS', was: string) => ({
    number,
    fullName,
    inputs: [{ itemCode, value: was, was }],
  })
  month.correction = {
    number: 1,
    status: 'DRAFT',
    reason: 'Bonus and overtime typed wrong',
    employees: [
      row('0017', 'Youssef Gharbi', 'OVERTIME', '10.00'),
      row('0042', 'Amira Ben Salah', 'BONUS', '500.000'),
    ],
  }
  const save = (number: string) => (body: unknown) => {
    const person = month.correction!.employees.find((e) => e.number === number)!
    person.inputs[0].value = (body as { value: string }).value + (number === '0042' ? '.000' : '.00')
    return { body: month }
  }
  return stubApi({
    'GET /api/pay-items': { body: PAY_ITEMS },
    'GET /api/periods/2027-01/inputs': () => ({ body: month }),
    'PUT /api/runs/2027-01/corrections/1/inputs/0042/BONUS': save('0042'),
    'PUT /api/runs/2027-01/corrections/1/inputs/0017/OVERTIME': save('0017'),
  })
}
