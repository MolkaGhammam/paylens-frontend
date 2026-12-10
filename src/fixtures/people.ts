import type { Person } from '../session/types'

/** The four seeded demo users, for tests and the HR contact on My details. */
export type DemoPerson = Person & { id: 'amira' | 'karim' | 'leila' | 'sami' }

export const PEOPLE: readonly DemoPerson[] = [
  {
    id: 'amira',
    fullName: 'Amira Ben Salah',
    fullNameAr: 'أميرة بن صالح',
    role: 'EMPLOYEE',
    username: 'amira@medina-co.tn',
  },
  {
    id: 'karim',
    fullName: 'Karim Haddad',
    fullNameAr: 'كريم حداد',
    role: 'HR',
    username: 'karim@medina-co.tn',
  },
  {
    id: 'leila',
    fullName: 'Leila Trabelsi',
    fullNameAr: 'ليلى الطرابلسي',
    role: 'PAYROLL',
    username: 'leila@medina-co.tn',
  },
  {
    id: 'sami',
    fullName: 'Sami Mansour',
    fullNameAr: 'سامي المنصور',
    role: 'ADMIN',
    username: 'sami@medina-co.tn',
  },
]
