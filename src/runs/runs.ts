import { api } from '../api'
import type { ItemCode, PayInput } from '../inputs/inputs'
import { useApi } from '../useApi'

export type RunStatus = 'DRAFT' | 'CALCULATED' | 'APPROVED' | 'PAID'

export type PersonStatus = 'READY' | 'SALARY_MISSING' | 'FAMILY_SITUATION_MISSING'

export interface RunRow {
  period: string
  status: RunStatus
  approvedAt: string | null
  /** The day the bank paid; absent or null until the run is paid. */
  paidOn?: string | null
  totalNet: string | null
  toFix: number
}

export interface RunPerson {
  number: string
  fullName: string
  gross: string | null
  status: PersonStatus
  /** Phase 2: the month's inputs and a join or leave date within the month. */
  inputs?: ItemCode[]
  joinedOn?: string | null
  leavesOn?: string | null
}

export interface Run {
  period: string
  status: RunStatus
  ruleVersion: string
  readyCount: number
  total: number
  employees: RunPerson[]
  /** Phase 2: how many inputs HR entered for the month. */
  inputCount?: number
  /** Null until the run is calculated. */
  totals: RunTotals | null
  /** Null while the run is a draft, or when the month before has no calculated run. */
  comparison: RunComparison | null
  /** Null until the run is approved. */
  approval: RunApproval | null
  /** Phase 3: the month's corrections, oldest first. */
  corrections?: { number: number; status: string }[]
}

export type ChangeReason = 'JOINED' | 'LEFT' | 'INPUT' | 'SALARY_CHANGED' | 'RULE_VERSION_CHANGED' | 'OTHER'

/** One person whose net pay moved since last month, and why. on is the join or leave date. */
export interface ChangeLine {
  employeeName: string
  reason: ChangeReason
  difference: string
  on: string | null
  inputs: PayInput[]
  from: string | null
  to: string | null
}

/** A rule whose value differs from last month's version. Rates are fractions ("0.005"). */
export interface RuleChange {
  code: 'CSS_RATE'
  from: string
  to: string
  version: string
}

export interface RunComparison {
  previousPeriod: string
  difference: string
  /** One line per person whose net changed, biggest first, and the rules that changed. */
  lines: ChangeLine[]
  ruleChanges: RuleChange[]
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

export const openRun = (period: string) => api<Run>('/api/runs', { body: { period } })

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
  /**
   * Set when an employee or input change sent the run back to draft; from and to only for a
   * salary, item only for an input.
   */
  change: { employeeName: string; from: string | null; to: string | null; item?: ItemCode | null } | null
}

export const useRunEvents = (period: string) =>
  useApi<RunEvent[]>(`/api/runs/${encodeURIComponent(period)}/events`)
