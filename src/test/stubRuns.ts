import type { Run, RunPerson, RunRow } from '../runs/runs'
import { stubApi } from './stubApi'
import { API_EMPLOYEES } from './stubEmployees'

const people = (sarraFixed: boolean): RunPerson[] =>
  API_EMPLOYEES.filter((e) => e.hireDate <= '2026-12-31').map((e) => ({
    number: e.number,
    fullName: e.fullName,
    gross: e.salary?.gross ?? null,
    status: e.familySituation || sarraFixed ? 'READY' : 'FAMILY_SITUATION_MISSING',
  }))

/** December 2026 as GET /api/runs/2026-12 returns it, before or after HR fixes Sarra. */
export function decemberRun(sarraFixed = false): Run {
  return {
    period: '2026-12',
    status: 'DRAFT',
    ruleVersion: '2026.1',
    readyCount: sarraFixed ? 6 : 5,
    total: 6,
    employees: people(sarraFixed),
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

/** The first read shows Sarra blocked; every later read ("Check again") shows her fixed. */
export function stubRuns() {
  let reads = 0
  return stubApi({
    'GET /api/runs': { body: RUN_ROWS },
    'GET /api/runs/2026-12': () => ({ body: decemberRun(reads++ > 0) }),
    'GET /api/runs/2026-10': { status: 404, body: { code: 'RUN_NOT_FOUND' } },
  })
}
