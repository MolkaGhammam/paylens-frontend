/** The four people you can sign in as in Phase 0. Real sign-in is US-01 in Phase 1. */
export type Role = 'EMPLOYEE' | 'HR' | 'PAYROLL' | 'ADMIN'

export interface Person {
  id: 'amira' | 'karim' | 'leila' | 'sami'
  fullName: string
  /** Arabic spelling of the name, used only in the header when the interface is in Arabic. */
  fullNameAr: string
  firstName: string
  firstNameAr: string
  role: Role
  email: string
}

export const PEOPLE: readonly Person[] = [
  {
    id: 'amira',
    fullName: 'Amira Ben Salah',
    fullNameAr: 'أميرة بن صالح',
    firstName: 'Amira',
    firstNameAr: 'أميرة',
    role: 'EMPLOYEE',
    email: 'amira@medina-co.tn',
  },
  {
    id: 'karim',
    fullName: 'Karim Haddad',
    fullNameAr: 'كريم حداد',
    firstName: 'Karim',
    firstNameAr: 'كريم',
    role: 'HR',
    email: 'karim@medina-co.tn',
  },
  {
    id: 'leila',
    fullName: 'Leila Trabelsi',
    fullNameAr: 'ليلى الطرابلسي',
    firstName: 'Leila',
    firstNameAr: 'ليلى',
    role: 'PAYROLL',
    email: 'leila@medina-co.tn',
  },
  {
    id: 'sami',
    fullName: 'Sami Mansour',
    fullNameAr: 'سامي المنصور',
    firstName: 'Sami',
    firstNameAr: 'سامي',
    role: 'ADMIN',
    email: 'sami@medina-co.tn',
  },
]

export const HOME_BY_ROLE: Record<Role, string> = {
  EMPLOYEE: '/me',
  HR: '/hr/employees',
  PAYROLL: '/payroll/runs',
  ADMIN: '/admin/users',
}

export function personById(id: string): Person | undefined {
  return PEOPLE.find((person) => person.id === id)
}
