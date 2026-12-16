import type { RuleVersionView } from '../rules/rules'
import { stubApi } from './stubApi'

const version = (version: string, year: number, cssRate: string): RuleVersionView => ({
  version,
  validFrom: `${year}-01-01`,
  validTo: `${year}-12-31`,
  cnssEmployeeRate: '0.0968',
  cnssEmployerRate: '0.1707',
  professionalExpensesRate: '0.1',
  professionalExpensesCap: '2000.000',
  headOfHousehold: '300.000',
  perChild: '100.000',
  maxChildren: 4,
  irpp: { brackets: 8, lowestRate: '0', highestRate: '0.4' },
  cssRate,
  cssThreshold: '5000.000',
  hoursPerMonth: 208,
  overtimePremium: '0.75',
  daysPerMonth: 26,
})

export const RULE_VERSIONS = [version('2026.1', 2026, '0.005'), version('2027.1', 2027, '0.01')]

export const stubRules = () => stubApi({ 'GET /api/rule-versions': { body: RULE_VERSIONS } })
