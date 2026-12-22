import { api } from '../api'
import type { ItemCode } from '../inputs/inputs'
import type { RunApproval } from '../runs/runs'
import { useApi } from '../useApi'

export type CorrectionStatus = 'DRAFT' | 'CALCULATED' | 'APPROVED' | 'PAID'

/** An input as approved (from) and as corrected (to); null when the item was absent. */
export interface InputChange {
  itemCode: ItemCode
  from: string | null
  to: string | null
}

export interface CorrectionPerson {
  number: string
  fullName: string
  /** True once HR changed at least one of this person's inputs. */
  changed: boolean
}

/** One person's net difference against the latest approved version, and the inputs behind it. */
export interface CorrectionLine {
  number: string
  fullName: string
  changes: InputChange[]
  difference: string
}

export interface Correction {
  period: string
  number: number
  status: CorrectionStatus
  /** For payroll and HR only, never shown to employees. */
  reason: string
  ruleVersion: string
  employees: CorrectionPerson[]
  /** Differences against the latest approved versions; null until calculated. */
  totals: { net: string; employerCost: string } | null
  lines: CorrectionLine[]
  approval: RunApproval | null
  /** The month's total net pay over the latest versions, once the correction is approved. */
  periodNet: string | null
  /** The day the bank paid the correction's transfers. */
  paidOn: string | null
}

const base = (period: string, number: number | string) =>
  `/api/runs/${encodeURIComponent(period)}/corrections/${encodeURIComponent(number)}`

export const correctionPath = base

export const useCorrection = (period: string, number: string) => useApi<Correction>(base(period, number))

export const openCorrection = (period: string, reason: string, employeeIds: string[]) =>
  api<Correction>(`/api/runs/${encodeURIComponent(period)}/corrections`, { body: { reason, employeeIds } })

export const calculateCorrection = (period: string, number: number) =>
  api<Correction>(`${base(period, number)}/calculate`, { method: 'POST' })

export const approveCorrection = (period: string, number: number) =>
  api<Correction>(`${base(period, number)}/approve`, { method: 'POST' })
