import { DECEMBER_EMPLOYER_COST, DECEMBER_TOTAL_NET, NOVEMBER_TOTAL_NET, DECEMBER_DIFFERENCE } from './storyline'

/** Payroll runs, shaped like the future /api/payroll-runs response (US-03, US-08). */
export interface RunRow {
  period: string
  status: 'DRAFT' | 'APPROVED'
  approvedOn?: string
  totalNet?: string
}

export const RUNS: RunRow[] = [
  { period: '2026-12', status: 'DRAFT' },
  { period: '2026-11', status: 'APPROVED', approvedOn: '2026-11-27', totalNet: NOVEMBER_TOTAL_NET },
  { period: '2026-10', status: 'APPROVED', approvedOn: '2026-10-28', totalNet: '11204.856' },
  { period: '2026-09', status: 'APPROVED', approvedOn: '2026-09-29', totalNet: '11204.856' },
]

/** What "Calculate" shows for December, as the API will return it (US-04). */
export const DECEMBER_RUN = {
  period: '2026-12',
  previousPeriod: '2026-11',
  employeeCount: 6,
  totalNet: DECEMBER_TOTAL_NET,
  difference: DECEMBER_DIFFERENCE,
  employerCost: DECEMBER_EMPLOYER_COST,
  reason: { code: 'RAISE' as const, employeeName: 'Sarra Mejri', from: '1700.000', to: '1850.000' },
}

export type HistoryCode = 'OPENED' | 'CALCULATED' | 'CALCULATED_AGAIN' | 'BACK_TO_DRAFT' | 'APPROVED'

export interface HistoryEvent {
  code: HistoryCode
  by: string
  at: string
  employees?: number
  change?: { employeeName: string; from: string; to: string }
}

/** The audit trail of each run, newest first (US-08). Nothing here can be edited. */
export const HISTORY: Record<string, HistoryEvent[]> = {
  '2026-12': [{ code: 'OPENED', by: 'Leila Trabelsi', at: '2026-12-21T09:00:00' }],
  '2026-11': [
    { code: 'APPROVED', by: 'Leila Trabelsi', at: '2026-11-27T10:20:00' },
    { code: 'CALCULATED_AGAIN', by: 'Leila Trabelsi', at: '2026-11-26T11:30:00', employees: 6 },
    {
      code: 'BACK_TO_DRAFT',
      by: 'Karim Haddad',
      at: '2026-11-26T10:45:00',
      change: { employeeName: 'Amira Ben Salah', from: '2800.000', to: '3000.000' },
    },
    { code: 'CALCULATED', by: 'Leila Trabelsi', at: '2026-11-25T16:02:00', employees: 6 },
    { code: 'OPENED', by: 'Leila Trabelsi', at: '2026-11-24T09:10:00' },
  ],
  '2026-10': [
    { code: 'APPROVED', by: 'Leila Trabelsi', at: '2026-10-28T10:00:00' },
    { code: 'CALCULATED', by: 'Leila Trabelsi', at: '2026-10-27T15:05:00', employees: 6 },
    { code: 'OPENED', by: 'Leila Trabelsi', at: '2026-10-21T09:00:00' },
  ],
  '2026-09': [
    { code: 'APPROVED', by: 'Leila Trabelsi', at: '2026-09-29T09:40:00' },
    { code: 'CALCULATED', by: 'Leila Trabelsi', at: '2026-09-28T14:40:00', employees: 6 },
    { code: 'OPENED', by: 'Leila Trabelsi', at: '2026-09-22T09:05:00' },
  ],
}
