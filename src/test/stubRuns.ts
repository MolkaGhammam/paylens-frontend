import type { ChangeLine, Run, RunEvent, RunPerson, RunRow, RunTotals } from '../runs/runs'
import { stubApi } from './stubApi'
import { API_EMPLOYEES } from './stubEmployees'

const people = (sarraFixed: boolean): RunPerson[] =>
  API_EMPLOYEES.filter((e) => e.hireDate <= '2026-12-31').map((e) => ({
    number: e.number,
    fullName: e.fullName,
    gross: e.salary?.gross ?? null,
    status: e.familySituation || sarraFixed ? 'READY' : 'FAMILY_SITUATION_MISSING',
  }))

const DECEMBER_TOTALS: RunTotals = {
  headcount: 6,
  gross: '15900.000',
  net: '11419.432',
  employerCost: '18614.130',
}

/** December 2026 as GET /api/runs/2026-12 returns it, before or after HR fixes Sarra. */
export function decemberRun(sarraFixed = false, calculated = false, approved = false): Run {
  return {
    period: '2026-12',
    status: approved ? 'APPROVED' : calculated ? 'CALCULATED' : 'DRAFT',
    ruleVersion: '2026.1',
    readyCount: sarraFixed ? 6 : 5,
    total: 6,
    employees: people(sarraFixed),
    totals: calculated ? DECEMBER_TOTALS : null,
    comparison: calculated
      ? {
          previousPeriod: '2026-11',
          difference: '104.279',
          lines: [
            {
              employeeName: 'Sarra Mejri',
              reason: 'SALARY_CHANGED',
              difference: '104.279',
              on: null,
              inputs: [],
              from: '1700.000',
              to: '1850.000',
            },
          ],
          ruleChanges: [],
        }
      : null,
    approval: approved
      ? { fullName: 'Leila Trabelsi', fullNameAr: 'ليلى الطرابلسي', at: '2026-12-30T14:20:00Z' }
      : null,
  }
}

export const RUN_ROWS: RunRow[] = [
  { period: '2026-12', status: 'DRAFT', approvedAt: null, totalNet: null, toFix: 1 },
  {
    period: '2026-11',
    status: 'APPROVED',
    approvedAt: '2026-11-27T09:20:00Z',
    totalNet: '11315.153',
    toFix: 0,
  },
  {
    period: '2026-10',
    status: 'APPROVED',
    approvedAt: '2026-10-28T09:00:00Z',
    totalNet: '11190.897',
    toFix: 0,
  },
]

/**
 * The first read shows Sarra blocked; every later read ("Check again") shows her fixed. Calculate
 * answers with notReady when given, as the API does while someone blocks the run. With approved,
 * December is already approved when the page opens.
 */
export function stubRuns({ notReady = false, approved = false } = {}) {
  let reads = approved ? 1 : 0
  let calculated = approved
  return stubApi({
    'GET /api/runs': { body: RUN_ROWS },
    'GET /api/runs/2026-12': () => ({ body: decemberRun(reads++ > 0, calculated, approved) }),
    'POST /api/runs/2026-12/calculate': () => {
      if (notReady) return { status: 409, body: { code: 'RUN_NOT_READY' } }
      calculated = true
      return { body: decemberRun(true, true) }
    },
    'POST /api/runs/2026-12/approve': () => {
      if (!calculated) return { status: 409, body: { code: 'RUN_NOT_CALCULATED' } }
      approved = true
      return { body: decemberRun(true, true, true) }
    },
    'GET /api/runs/2026-10': { status: 404, body: { code: 'RUN_NOT_FOUND' } },
  })
}

const leila = { fullName: 'Leila Trabelsi', fullNameAr: 'ليلى الطرابلسي' }
const karim = { fullName: 'Karim Haddad', fullNameAr: 'كريم حداد' }
const plain = { employees: null, change: null }

/** The seeded story, as GET /api/runs/{period}/events returns it (UTC instants, newest first). */
export const EVENTS: Record<string, RunEvent[]> = {
  '2026-11': [
    { ...leila, ...plain, code: 'APPROVED', at: '2026-11-27T09:20:00Z' },
    { ...leila, ...plain, code: 'CALCULATED_AGAIN', at: '2026-11-26T10:30:00Z', employees: 6 },
    {
      ...karim,
      ...plain,
      code: 'BACK_TO_DRAFT',
      at: '2026-11-26T09:45:00Z',
      change: { employeeName: 'Amira Ben Salah', from: '2800.000', to: '3000.000' },
    },
    { ...leila, ...plain, code: 'CALCULATED', at: '2026-11-25T15:02:00Z', employees: 6 },
    { ...leila, ...plain, code: 'OPENED', at: '2026-11-24T08:10:00Z' },
  ],
  '2026-10': [
    { ...leila, ...plain, code: 'APPROVED', at: '2026-10-28T09:00:00Z' },
    { ...leila, ...plain, code: 'CALCULATED', at: '2026-10-27T14:05:00Z', employees: 6 },
    { ...leila, ...plain, code: 'OPENED', at: '2026-10-21T08:00:00Z' },
  ],
  '2026-12': [
    { ...leila, ...plain, code: 'CALCULATED_AGAIN', at: '2026-12-30T14:00:00Z', employees: 6 },
    {
      ...karim,
      ...plain,
      code: 'BACK_TO_DRAFT',
      at: '2026-12-30T13:00:00Z',
      change: { employeeName: 'Sarra Mejri', from: null, to: null },
    },
  ],
}

export function stubHistory() {
  return stubApi({
    'GET /api/runs': { body: RUN_ROWS },
    ...Object.fromEntries(
      Object.entries(EVENTS).map(([period, body]) => [`GET /api/runs/${period}/events`, { body }]),
    ),
    'GET /api/runs/2025-01/events': { status: 404, body: { code: 'RUN_NOT_FOUND' } },
  })
}

const JANUARY_NOTES: Record<string, Pick<RunPerson, 'inputs' | 'joinedOn' | 'leavesOn'>> = {
  '0008': { inputs: ['EXPENSE_REIMBURSEMENT'] },
  '0017': { inputs: ['OVERTIME'] },
  '0023': { inputs: ['SALARY_ADVANCE'], leavesOn: '2027-01-15' },
  '0031': { inputs: ['UNPAID_ABSENCE'] },
  '0042': { inputs: ['BONUS'] },
  '0061': { joinedOn: '2027-01-01' },
}

const change = (employeeName: string, reason: ChangeLine['reason'], difference: string) => ({
  employeeName,
  reason,
  difference,
  on: null,
  inputs: [],
  from: null,
  to: null,
})

/** January 2027 as the Phase 2 API will return it: Youssef single, total 12,760.198. */
export function januaryRun(calculated = false): Run {
  return {
    period: '2027-01',
    status: calculated ? 'CALCULATED' : 'DRAFT',
    ruleVersion: '2027.1',
    readyCount: 7,
    total: 7,
    inputCount: 5,
    employees: API_EMPLOYEES.map((e) => ({
      number: e.number,
      fullName: e.fullName,
      gross: e.salary?.gross ?? null,
      status: 'READY',
      ...JANUARY_NOTES[e.number],
    })),
    totals: calculated
      ? { headcount: 7, gross: '17971.386', net: '12760.198', employerCost: '21039.101' }
      : null,
    comparison: calculated
      ? {
          previousPeriod: '2026-12',
          difference: '1340.766',
          lines: [
            { ...change('Mehdi Karoui', 'JOINED', '1963.495'), on: '2027-01-01' },
            {
              ...change('Walid Chaabane', 'LEFT', '-1038.766'),
              on: '2027-01-15',
              inputs: [{ itemCode: 'SALARY_ADVANCE', value: '200.000' }],
            },
            {
              ...change('Amira Ben Salah', 'INPUT', '285.342'),
              inputs: [{ itemCode: 'BONUS', value: '500.000' }],
            },
            {
              ...change('Youssef Gharbi', 'INPUT', '137.746'),
              inputs: [{ itemCode: 'OVERTIME', value: '10.00' }],
            },
            {
              ...change('Sarra Mejri', 'INPUT', '-104.651'),
              inputs: [{ itemCode: 'UNPAID_ABSENCE', value: '2.00' }],
            },
            {
              ...change('Hichem Jaziri', 'INPUT', '97.600'),
              inputs: [{ itemCode: 'EXPENSE_REIMBURSEMENT', value: '120.000' }],
            },
          ],
          ruleChanges: [{ code: 'CSS_RATE', from: '0.005', to: '0.01', version: '2027.1' }],
        }
      : null,
    approval: null,
  }
}

/** January opens ready; Calculate is refused for Nour when negativeNet is set. */
export function stubJanuary({ negativeNet = false } = {}) {
  let calculated = false
  return stubApi({
    'GET /api/runs/2027-01': () => ({ body: januaryRun(calculated) }),
    'POST /api/runs/2027-01/calculate': () => {
      if (negativeNet)
        return {
          status: 422,
          body: { code: 'NEGATIVE_NET', employees: [{ number: '0055', fullName: 'Nour Ayari' }] },
        }
      calculated = true
      return { body: januaryRun(true) }
    },
  })
}
