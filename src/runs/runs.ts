import { api } from '../api'
import { useApi } from '../useApi'

export type RunStatus = 'DRAFT' | 'CALCULATED' | 'APPROVED'

export type PersonStatus = 'READY' | 'SALARY_MISSING' | 'FAMILY_SITUATION_MISSING'

export interface RunRow {
  period: string
  status: RunStatus
  approvedAt: string | null
  totalNet: string | null
  toFix: number
}

export interface RunPerson {
  number: string
  fullName: string
  gross: string | null
  status: PersonStatus
}

export interface Run {
  period: string
  status: RunStatus
  ruleVersion: string
  readyCount: number
  total: number
  employees: RunPerson[]
  /** Null until the run is calculated. */
  totals: RunTotals | null
  /** Null while the run is a draft, or when the month before has no calculated run. */
  comparison: RunComparison | null
  /** Null until the run is approved. */
  approval: RunApproval | null
}

/** from is null for someone who joined, to for someone who left. */
export interface RunChange {
  employeeName: string
  from: string | null
  to: string | null
}

export interface RunComparison {
  previousPeriod: string
  difference: string
  changes: RunChange[]
}

export interface RunApproval {
  fullName: string
  fullNameAr: string
  at: string
}

export interface RunTotals {
  headcount: number
  gross: string
  net: string
  employerCost: string
}

export const useRuns = () => useApi<RunRow[]>('/api/runs')

export const useRun = (period: string) => useApi<Run>(`/api/runs/${encodeURIComponent(period)}`)

export const calculateRun = (period: string) =>
  api<Run>(`/api/runs/${encodeURIComponent(period)}/calculate`, { method: 'POST' })

export const approveRun = (period: string) =>
  api<Run>(`/api/runs/${encodeURIComponent(period)}/approve`, { method: 'POST' })

export type RunEventCode = 'OPENED' | 'CALCULATED' | 'CALCULATED_AGAIN' | 'BACK_TO_DRAFT' | 'APPROVED'

/** One step of a run's history, newest first. at is an instant (UTC). */
export interface RunEvent {
  code: RunEventCode
  fullName: string
  fullNameAr: string
  at: string
  employees: number | null
  /** Set when an employee change sent the run back to draft; from and to only for a salary. */
  change: { employeeName: string; from: string | null; to: string | null } | null
}

export const useRunEvents = (period: string) =>
  useApi<RunEvent[]>(`/api/runs/${encodeURIComponent(period)}/events`)
