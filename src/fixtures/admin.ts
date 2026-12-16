import { COMPANY_NAME } from './storyline'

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
