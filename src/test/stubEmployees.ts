import type { Employee } from '../employees/employees'
import { EMPLOYEES } from '../fixtures/employees'
import { stubApi } from './stubApi'

/** The seeded story employees, shaped like GET /api/employees. */
export const API_EMPLOYEES: Employee[] = EMPLOYEES.map((e) => ({
  number: e.number,
  fullName: e.fullName,
  hireDate: e.hireDate,
  endDate: null,
  familySituation: e.familySituation,
  children: e.children,
  salary: { gross: e.salary.gross, since: e.salary.since, previousGross: e.salary.previousGross ?? null },
}))

export function stubEmployees(more: Parameters<typeof stubApi>[0] = {}) {
  const routes: Parameters<typeof stubApi>[0] = { 'GET /api/employees': { body: API_EMPLOYEES } }
  for (const e of API_EMPLOYEES) routes[`GET /api/employees/${e.number}`] = { body: e }
  routes['GET /api/employees/9999'] = { status: 404, body: { code: 'EMPLOYEE_NOT_FOUND' } }
  return stubApi({ ...routes, ...more })
}
