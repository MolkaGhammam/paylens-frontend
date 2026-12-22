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
  /** Phase 3: the month's corrections, oldest first. */
  corrections?: CorrectionSummary[]
}

/** A correction in short: the items HR changed and the net difference once calculated. */
export interface CorrectionSummary {
  number: number
  status: RunStatus
  items: ItemCode[]
  difference: string | null
  paidOn: string | null
  approvedAt: string | null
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
  corrections?: CorrectionSummary[]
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

export type RunEventCode =
  | 'OPENED'
  | 'CALCULATED'
  | 'CALCULATED_AGAIN'
  | 'BACK_TO_DRAFT'
  | 'APPROVED'
  | 'PAYMENT_FILE_CREATED'
  | 'PAID'
  | 'CORRECTION_OPENED'
  | 'CORRECTION_INPUTS_CHANGED'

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
  /** A bank file's count and total, or the day a run was paid. */
  payment?: { transfers: number | null; total: string | null; paidOn: string | null } | null
  /** The number of the correction the step belongs to; null for the regular run. */
  correction?: number | null
  /** Why a correction was opened. */
  reason?: string | null
}

export const useRunEvents = (period: string) =>
  useApi<RunEvent[]>(`/api/runs/${encodeURIComponent(period)}/events`)
