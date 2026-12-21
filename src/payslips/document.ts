import { useApi } from '../useApi'
import type { PayslipLine } from './payslips'

/** One version of a payslip laid out as the printed document. Every total comes from the API. */
export interface PayslipDocument {
  period: string
  /** 0 is the original; a correction's payslip carries its correction number. */
  version: number
  /** Every version of the month, oldest first; at is the approval instant. */
  versions: { version: number; at: string }[]
  /** The approval day of the payslip this one replaces (YYYY-MM-DD), for a correction. */
  replaces: string | null
  company: { name: string; address: string; cnssNumber: string; taxId: string }
  employee: {
    number: string
    fullName: string
    jobTitle: string | null
    familySituation: 'SINGLE' | 'HEAD_OF_HOUSEHOLD'
    children: number
    /** Only the last 4 digits ever reach the employee. */
    ribEnd: string | null
  }
  daysPaid: number
  daysInPeriod: number
  lines: PayslipLine[]
  gross: string
  totalEarnings: string
  totalDeductions: string
  netPay: string
  employerCost: string
  /** The original payment, then each correction's difference. */
  payments: { paidOn: string; amount: string }[]
  ruleVersion: string
  calculatedAt: string
}

export const usePayslipDocument = (period: string, version: string | null) =>
  useApi<PayslipDocument>(
    `/api/me/payslips/${encodeURIComponent(period)}/document${version ? `?version=${encodeURIComponent(version)}` : ''}`,
  )
