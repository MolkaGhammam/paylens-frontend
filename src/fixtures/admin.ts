import { COMPANY_NAME, RULE_VERSION } from './storyline'

export type UserRole = 'ADMIN' | 'PAYROLL' | 'HR' | 'EMPLOYEE'

export interface UserRow {
  name: string
  email: string
  role: UserRole
}

export const USERS: UserRow[] = [
  { name: 'Sami Mansour', email: 'sami@medina-co.tn', role: 'ADMIN' },
  { name: 'Leila Trabelsi', email: 'leila@medina-co.tn', role: 'PAYROLL' },
  { name: 'Karim Haddad', email: 'karim@medina-co.tn', role: 'HR' },
  { name: 'Amira Ben Salah', email: 'amira@medina-co.tn', role: 'EMPLOYEE' },
  { name: 'Hichem Jaziri', email: 'hichem@medina-co.tn', role: 'EMPLOYEE' },
  { name: 'Youssef Gharbi', email: 'youssef@medina-co.tn', role: 'EMPLOYEE' },
  { name: 'Walid Chaabane', email: 'walid@medina-co.tn', role: 'EMPLOYEE' },
  { name: 'Sarra Mejri', email: 'sarra@medina-co.tn', role: 'EMPLOYEE' },
  { name: 'Nour Ayari', email: 'nour@medina-co.tn', role: 'EMPLOYEE' },
]

export const USERS_SHOWN_FIRST = 6

export const COMPANY = {
  name: COMPANY_NAME,
  cnssEmployerNumber: '0000000-00',
  taxId: '0000000/A/M/000',
  defaultLanguage: 'fr' as 'en' | 'fr' | 'ar',
}

export type RuleItem =
  | { code: 'CNSS_EMPLOYEE' | 'CNSS_EMPLOYER' | 'OVERTIME_PREMIUM'; rate: string }
  | { code: 'PROFESSIONAL_EXPENSES'; rate: string; yearlyCap: string }
  | { code: 'FAMILY_DEDUCTIONS'; headOfHousehold: string; perChild: string; maxChildren: number }
  | { code: 'IRPP'; brackets: number; fromRate: string; toRate: string }
  | { code: 'CSS'; rate: string; threshold: string }
  | { code: 'HOURS_PER_MONTH' | 'DAYS_PER_MONTH'; count: string }

export interface RuleVersion {
  version: string
  validFrom: string
  validTo: string
  items: RuleItem[]
}

const items = (cssRate: string): RuleItem[] => [
  { code: 'CNSS_EMPLOYEE', rate: '9.68' },
  { code: 'CNSS_EMPLOYER', rate: '17.07' },
  { code: 'PROFESSIONAL_EXPENSES', rate: '10', yearlyCap: '2000.000' },
  { code: 'FAMILY_DEDUCTIONS', headOfHousehold: '300.000', perChild: '100.000', maxChildren: 4 },
  { code: 'IRPP', brackets: 8, fromRate: '0', toRate: '40' },
  { code: 'CSS', rate: cssRate, threshold: '5000.000' },
  { code: 'HOURS_PER_MONTH', count: '208' },
  { code: 'OVERTIME_PREMIUM', rate: '75' },
  { code: 'DAYS_PER_MONTH', count: '26' },
]

/** The two rule versions, as GET /api/rule-versions will return them. */
export const RULE_VERSIONS: RuleVersion[] = [
  { version: RULE_VERSION, validFrom: '2026-01-01', validTo: '2026-12-31', items: items('0.5') },
  { version: '2027.1', validFrom: '2027-01-01', validTo: '2027-12-31', items: items('1') },
]
