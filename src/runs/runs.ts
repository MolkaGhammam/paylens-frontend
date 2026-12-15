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
