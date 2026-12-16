import { fractionToPercent } from '../i18n/formatRate'
import { useApi } from '../useApi'

/** One rule version as GET /api/rule-versions returns it. Rates are fractions. */
export interface RuleVersionView {
  version: string
  validFrom: string
  validTo: string
  cnssEmployeeRate: string
  cnssEmployerRate: string
  professionalExpensesRate: string
  professionalExpensesCap: string
  headOfHousehold: string
  perChild: string
  maxChildren: number
  irpp: { brackets: number; lowestRate: string; highestRate: string }
  cssRate: string
  cssThreshold: string
  hoursPerMonth: number
  overtimePremium: string
  daysPerMonth: number
}

/** One row of the rules table; rates are percentages, ready for formatRate. */
export type RuleItem =
  | { code: 'CNSS_EMPLOYEE' | 'CNSS_EMPLOYER' | 'OVERTIME_PREMIUM'; rate: string }
  | { code: 'PROFESSIONAL_EXPENSES'; rate: string; yearlyCap: string }
  | { code: 'FAMILY_DEDUCTIONS'; headOfHousehold: string; perChild: string; maxChildren: number }
  | { code: 'IRPP'; brackets: number; fromRate: string; toRate: string }
  | { code: 'CSS'; rate: string; threshold: string }
  | { code: 'HOURS_PER_MONTH' | 'DAYS_PER_MONTH'; count: number }

export function ruleItems(v: RuleVersionView): RuleItem[] {
  const p = fractionToPercent
  return [
    { code: 'CNSS_EMPLOYEE', rate: p(v.cnssEmployeeRate) },
    { code: 'CNSS_EMPLOYER', rate: p(v.cnssEmployerRate) },
    {
      code: 'PROFESSIONAL_EXPENSES',
      rate: p(v.professionalExpensesRate),
      yearlyCap: v.professionalExpensesCap,
    },
    {
      code: 'FAMILY_DEDUCTIONS',
      headOfHousehold: v.headOfHousehold,
      perChild: v.perChild,
      maxChildren: v.maxChildren,
    },
    {
      code: 'IRPP',
      brackets: v.irpp.brackets,
      fromRate: p(v.irpp.lowestRate),
      toRate: p(v.irpp.highestRate),
    },
    { code: 'CSS', rate: p(v.cssRate), threshold: v.cssThreshold },
    { code: 'HOURS_PER_MONTH', count: v.hoursPerMonth },
    { code: 'OVERTIME_PREMIUM', rate: p(v.overtimePremium) },
    { code: 'DAYS_PER_MONTH', count: v.daysPerMonth },
  ]
}

export const useRuleVersions = () => useApi<RuleVersionView[]>('/api/rule-versions')
