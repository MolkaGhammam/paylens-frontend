import { api } from '../api'
import { TODAY } from '../fixtures/storyline'
import { useApi } from '../useApi'

export type FamilySituation = 'SINGLE' | 'HEAD_OF_HOUSEHOLD'

export interface Employee {
  number: string
  fullName: string
  hireDate: string
  endDate: string | null
  /** Null means HR has not entered it yet, which blocks the run. */
  familySituation: FamilySituation | null
  children: number | null
  salary: { gross: string; since: string; previousGross: string | null } | null
  /** Phase 2: every salary, newest first; a raise can start on any day. */
  salaries?: { gross: string; from: string }[]
  /** Phase 3: printed on the payslip. */
  jobTitle?: string | null
  /** Phase 3: 20 digits, HR sees it in full; null until entered. */
  rib?: string | null
}

export interface EmployeeDetails {
  fullName: string
  hireDate: string
  familySituation: FamilySituation | null
  children: number | null
  /** Phase 3: left out, the job title stays as it is. */
  jobTitle?: string
}

export type ReadinessCode = 'READY' | 'FAMILY_MISSING' | 'STARTS_LATER'

type Readable = Pick<Employee, 'hireDate' | 'familySituation' | 'children'>

export function readiness(employee: Readable, period = TODAY.slice(0, 7)): ReadinessCode {
  if (employee.hireDate.slice(0, 7) > period) return 'STARTS_LATER'
  if (employee.familySituation === null || employee.children === null) return 'FAMILY_MISSING'
  return 'READY'
}

export const useEmployees = () => useApi<Employee[]>('/api/employees')

export const useEmployee = (number: string) =>
  useApi<Employee>(`/api/employees/${encodeURIComponent(number)}`)

export const createEmployee = (
  details: EmployeeDetails & { number: string; monthlyGross: string; rib?: string },
) => api<Employee>('/api/employees', { body: details })

export const updateEmployee = (number: string, details: EmployeeDetails) =>
  api<Employee>(`/api/employees/${encodeURIComponent(number)}`, { method: 'PUT', body: details })

/** Without validFrom the salary starts on the first day no approved run covers. */
export const changeSalary = (number: string, monthlyGross: string, validFrom?: string) =>
  api<Employee>(`/api/employees/${encodeURIComponent(number)}/salaries`, {
    body: validFrom ? { monthlyGross, validFrom } : { monthlyGross },
  })

export const setEndDate = (number: string, endDate: string | null) =>
  api<Employee>(`/api/employees/${encodeURIComponent(number)}/end-date`, {
    method: 'PUT',
    body: { endDate },
  })

/** Spaces are fine: the server removes them and checks the key. */
export const setBankAccount = (number: string, rib: string) =>
  api<Employee>(`/api/employees/${encodeURIComponent(number)}/bank-account`, {
    method: 'PUT',
    body: { rib },
  })
