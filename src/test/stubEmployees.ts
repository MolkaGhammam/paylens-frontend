import type { Employee } from '../employees/employees'
import { EMPLOYEES } from '../fixtures/employees'
import { stubApi } from './stubApi'

const BANK: Record<string, [jobTitle: string, rib: string | null]> = {
  '0008': ['Responsable financier', '99123000412008015856'],
  '0017': ['Ingénieur commercial', '99045000263017072495'],
  '0023': ['Chef de dépôt', '99210000884023039138'],
  '0031': ['Chargée clientèle', '99123000557031086644'],
  '0042': ['Comptable', '99045000421337004260'],
  '0055': ['Réceptionniste (temps partiel)', '99210000119055061374'],
  '0061': ['Développeur logiciel', null],
}

/** The seeded story employees, shaped like GET /api/employees. */
export const API_EMPLOYEES: Employee[] = EMPLOYEES.map((e) => ({
  number: e.number,
  fullName: e.fullName,
  hireDate: e.hireDate,
  endDate: null,
  familySituation: e.familySituation,
  children: e.children,
  salary: { gross: e.salary.gross, since: e.salary.since, previousGross: e.salary.previousGross ?? null },
  jobTitle: BANK[e.number]?.[0] ?? null,
  rib: BANK[e.number]?.[1] ?? null,
}))

export function stubEmployees(more: Parameters<typeof stubApi>[0] = {}) {
  const routes: Parameters<typeof stubApi>[0] = { 'GET /api/employees': { body: API_EMPLOYEES } }
  for (const e of API_EMPLOYEES) routes[`GET /api/employees/${e.number}`] = { body: e }
  routes['GET /api/employees/9999'] = { status: 404, body: { code: 'EMPLOYEE_NOT_FOUND' } }
  return stubApi({ ...routes, ...more })
}
