import type { Run, RunPerson, RunRow, RunTotals } from '../runs/runs'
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
