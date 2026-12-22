import { api } from '../api'
import { useApi } from '../useApi'

export type ItemCode = 'BONUS' | 'OVERTIME' | 'UNPAID_ABSENCE' | 'EXPENSE_REIMBURSEMENT' | 'SALARY_ADVANCE'

export type ItemUnit = 'AMOUNT' | 'HOURS' | 'DAYS'

/** A pay item of the fixed catalogue (GET /api/pay-items). Labels live in the translation files. */
export interface PayItem {
  code: ItemCode
  unit: ItemUnit
}

/** Hours and days are strings with up to 2 decimals, amounts with 3. */
export interface PayInput {
  itemCode: ItemCode
  value: string
}

export interface InputRow {
  number: string
  fullName: string
  /** Set only when the person joins or leaves during the period. */
  joinedOn: string | null
  leavesOn: string | null
  inputs: PayInput[]
}

/** was is the approved value, value the corrected one; null when the item is absent there. */
export interface CorrectedInput {
  itemCode: ItemCode
  value: string | null
  was: string | null
}

export interface CorrectionRow {
  number: string
  fullName: string
  inputs: CorrectedInput[]
}

/** The month's open correction: only these employees can be changed. */
export interface CorrectionInputs {
  number: number
  status: 'DRAFT' | 'CALCULATED'
  /** For payroll and HR only. */
  reason: string
  employees: CorrectionRow[]
}

/** One period as GET /api/periods/{period}/inputs returns it. */
export interface PeriodInputs {
  period: string
  locked: boolean
  employees: InputRow[]
  correction?: CorrectionInputs | null
}

export type InputError = 'AMOUNT_FORMAT' | 'QUANTITY_FORMAT' | 'ABSENCE_MAX'

const MAX_ABSENCE_DAYS = 26

/** Checks the typed value before it is sent; the API checks it again. */
export function validateInput(
  item: PayItem,
  text: string,
): { value: string | null; error: InputError | null } {
  const value = text.trim().replace(',', '.')
  const decimals = item.unit === 'AMOUNT' ? 3 : 2
  const format = new RegExp(`^\\d+(\\.\\d{1,${decimals}})?$`)
  if (!format.test(value) || /^0*(\.0*)?$/.test(value)) {
    return { value: null, error: item.unit === 'AMOUNT' ? 'AMOUNT_FORMAT' : 'QUANTITY_FORMAT' }
  }
  if (item.code === 'UNPAID_ABSENCE' && Number(value) > MAX_ABSENCE_DAYS) {
    return { value: null, error: 'ABSENCE_MAX' }
  }
  return { value, error: null }
}

export const usePayItems = () => useApi<PayItem[]>('/api/pay-items')

export const useOpenPeriod = () => useApi<{ period: string }>('/api/periods/open')

export const usePeriodInputs = (period: string) =>
  useApi<PeriodInputs>(`/api/periods/${encodeURIComponent(period)}/inputs`)

const inputPath = (period: string, number: string, item: ItemCode) =>
  `/api/periods/${encodeURIComponent(period)}/inputs/${encodeURIComponent(number)}/${item}`

/** Both answer with the whole period, so the screen redraws from the response. */
export const saveInput = (period: string, number: string, input: PayInput) =>
  api<PeriodInputs>(inputPath(period, number, input.itemCode), {
    method: 'PUT',
    body: { value: input.value },
  })

export const removeInput = (period: string, number: string, item: ItemCode) =>
  api<PeriodInputs>(inputPath(period, number, item), { method: 'DELETE' })

const correctionPath = (period: string, no: number, number: string, item: ItemCode) =>
  `/api/runs/${encodeURIComponent(period)}/corrections/${no}/inputs/${encodeURIComponent(number)}/${item}`

export const saveCorrectionInput = (period: string, no: number, number: string, input: PayInput) =>
  api<PeriodInputs>(correctionPath(period, no, number, input.itemCode), {
    method: 'PUT',
    body: { value: input.value },
  })
