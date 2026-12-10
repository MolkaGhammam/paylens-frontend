export type Role = 'EMPLOYEE' | 'HR' | 'PAYROLL' | 'ADMIN'

export interface Person {
  username: string
  fullName: string
  fullNameAr: string
  role: Role
}

export const HOME_BY_ROLE: Record<Role, string> = {
  EMPLOYEE: '/me',
  HR: '/hr/employees',
  PAYROLL: '/payroll/runs',
  ADMIN: '/admin/users',
}
