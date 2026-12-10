/**
 * PHASE 0 STAND-IN. This is the only payroll arithmetic in the frontend.
 *
 * The "add an employee" screen shows a live net-pay estimate, as the prototype does. In Phase 1
 * the payroll engine lives in the backend (US-04) and this file is replaced by an API call; the
 * browser will then only display the result. Rules are 2026.1 (docs/PRODUCT_PLAN.md).
 *
 * All amounts are handled in whole millimes (1 TND = 1000 millimes) and rounded half-up per line.
 */

export interface EstimateInput {
  /** Monthly gross salary as a decimal string with up to 3 decimals, for example "2700.500". */
  gross: string
  headOfHousehold: boolean
  children: number
}

const BRACKETS: [upTo: number, rate: number][] = [
  [5_000_000, 0],
  [10_000_000, 0.15],
  [20_000_000, 0.25],
  [30_000_000, 0.3],
  [40_000_000, 0.33],
  [50_000_000, 0.36],
  [70_000_000, 0.38],
  [Infinity, 0.4],
]

function toMillimes(decimal: string): number {
  const [whole, fraction = ''] = decimal.split('.')
  return Number(whole) * 1000 + Number(fraction.padEnd(3, '0').slice(0, 3))
}

function toDecimal(millimes: number): string {
  const sign = millimes < 0 ? '-' : ''
  const abs = Math.abs(millimes)
  return `${sign}${Math.trunc(abs / 1000)}.${String(abs % 1000).padStart(3, '0')}`
}

export function estimateNet({ gross, headOfHousehold, children }: EstimateInput): string {
  const g = toMillimes(gross)
  const cnss = Math.round((g * 968) / 10_000)
  const annual = (g - cnss) * 12
  const professionalExpenses = Math.min(annual * 0.1, 2_000_000)
  const family = (headOfHousehold ? 300_000 : 0) + 100_000 * Math.min(children, 4)
  const taxable = annual - professionalExpenses - family

  let tax = 0
  let lower = 0
  for (const [upper, rate] of BRACKETS) {
    if (taxable > lower) tax += (Math.min(taxable, upper) - lower) * rate
    lower = upper
  }

  const irpp = Math.round(tax / 12)
  const css = taxable <= 5_000_000 ? 0 : Math.round((taxable * 0.005) / 12)
  return toDecimal(g - cnss - irpp - css)
}

export type GrossError = 'REQUIRED' | 'FORMAT' | 'POSITIVE'

/** Checks the salary text the way the prototype does. Commas are ignored as thousands separators. */
export function validateGross(text: string): { value: string | null; error: GrossError | null } {
  const raw = text.replace(/,/g, '').trim()
  if (raw === '') return { value: null, error: 'REQUIRED' }
  if (!/^\d+(\.\d{1,3})?$/.test(raw)) return { value: null, error: 'FORMAT' }
  if (Number(raw) <= 0) return { value: null, error: 'POSITIVE' }
  return { value: raw, error: null }
}
