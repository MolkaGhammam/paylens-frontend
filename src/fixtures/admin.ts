import { COMPANY_NAME, RULE_VERSION } from './storyline'

/** Read-only data for the later-phase screens: users, company and rules. */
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

/** One row of the rules table. The frontend owns the wording; the API sends codes and numbers. */
export type RuleItem =
  | { code: 'CNSS_EMPLOYEE' | 'CNSS_EMPLOYER'; rate: string }
  | { code: 'PROFESSIONAL_EXPENSES'; rate: string; yearlyCap: string }
  | { code: 'FAMILY_DEDUCTIONS'; headOfHousehold: string; perChild: string; maxChildren: number }
  | { code: 'IRPP'; brackets: number; fromRate: string; toRate: string }
  | { code: 'CSS'; rate: string; threshold: string }

export const RULES = {
  version: RULE_VERSION,
  validFrom: '2026-01-01',
  validTo: '2026-12-31',
  next: { version: '2027.1', validFrom: '2027-01-01', cssRate: '1' },
  items: [
    { code: 'CNSS_EMPLOYEE', rate: '9.68' },
    { code: 'CNSS_EMPLOYER', rate: '17.07' },
    { code: 'PROFESSIONAL_EXPENSES', rate: '10', yearlyCap: '2000.000' },
    { code: 'FAMILY_DEDUCTIONS', headOfHousehold: '300.000', perChild: '100.000', maxChildren: 4 },
    { code: 'IRPP', brackets: 8, fromRate: '0', toRate: '40' },
    { code: 'CSS', rate: '0.5', threshold: '5000.000' },
  ] as RuleItem[],
}
