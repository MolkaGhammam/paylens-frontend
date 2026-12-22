import { api, ApiError, token } from '../api'
import { useApi } from '../useApi'

/** How a run (or a correction) is paid: one transfer per positive net amount. */
export interface Payment {
  transfers: number
  total: string
  company: { name: string; rib: string }
  /** Employees with an amount to pay but no bank account yet. */
  missing: { number: string; fullName: string }[]
  /** The last bank file written; at is an instant. */
  file: { name: string; at: string } | null
  /** The day the run was approved (YYYY-MM-DD, Tunis): a payment can't be earlier. */
  approvedOn: string
  /** The latest possible payment day, from the server's clock (the demo runs in 2027). */
  today: string
  paidOn: string | null
}

/** base is the run or correction path, like /api/runs/2027-01; null reads nothing. */
export const usePayment = (base: string | null) => useApi<Payment>(base && `${base}/payment`)

export const markPaid = (base: string, paidOn: string) =>
  api<Payment>(`${base}/payment`, { body: { paidOn } })

/** Fetches the bank file with the session token, then hands it to the browser as a download. */
export async function downloadBankFile(base: string, name: string): Promise<void> {
  const jwt = token.get()
  const response = await fetch(`${base}/payment/file`, {
    headers: jwt ? { Authorization: `Bearer ${jwt}` } : {},
  })
  if (!response.ok) {
    const problem = (await response.json().catch(() => ({}))) as { code?: string }
    throw new ApiError(response.status, problem.code ?? 'UNKNOWN')
  }
  const url = URL.createObjectURL(await response.blob())
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  link.click()
  URL.revokeObjectURL(url)
}

/** Groups a RIB the way Tunisian banks print it: bank, branch, account, key. */
export const prettyRib = (rib: string) =>
  `${rib.slice(0, 2)} ${rib.slice(2, 5)} ${rib.slice(5, 18)} ${rib.slice(18)}`

/** The client-side check of a payment date; the server checks it again. */
export function paidOnError(paidOn: string, approvedOn: string, today: string): string | null {
  if (!paidOn) return 'pay.dateRequired'
  if (paidOn < approvedOn) return 'pay.dateBeforeApproval'
  if (paidOn > today) return 'pay.dateInFuture'
  return null
}

/** paylens-2027-01-transfers.csv, or paylens-2027-01-c1-transfers.csv for a correction. */
export const bankFileName = (period: string, correction?: number) =>
  `paylens-${period}${correction ? `-c${correction}` : ''}-transfers.csv`
