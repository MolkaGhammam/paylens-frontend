/** The company's employees, shaped like the future /api/employees response (US-02). */
export type FamilySituation = 'SINGLE' | 'HEAD_OF_HOUSEHOLD'

export interface Employee {
  /** The employee number, also used in the URL: /hr/employees/0031. */
  number: string
  fullName: string
  hireDate: string
  /** A job code such as ACCOUNTANT; the frontend owns the words. */
  job?: string
  /** Null means HR has not entered it yet, which blocks the run. */
  familySituation: FamilySituation | null
  children: number | null
  salary: { gross: string; since: string; previousGross?: string }
}

export const EMPLOYEES: Employee[] = [
  {
    number: '0008',
    fullName: 'Hichem Jaziri',
    hireDate: '2019-09-02',
    familySituation: 'HEAD_OF_HOUSEHOLD',
    children: 3,
    salary: { gross: '5200.000', since: '2026-01-01' },
  },
  {
    number: '0017',
    fullName: 'Youssef Gharbi',
    hireDate: '2021-02-15',
    familySituation: 'SINGLE',
    children: 0,
    salary: { gross: '3000.000', since: '2025-07-01' },
  },
  {
    number: '0023',
    fullName: 'Walid Chaabane',
    hireDate: '2022-10-03',
    familySituation: 'HEAD_OF_HOUSEHOLD',
    children: 1,
    salary: { gross: '2400.000', since: '2026-01-01', previousGross: '2250.000' },
  },
  {
    number: '0031',
    fullName: 'Sarra Mejri',
    hireDate: '2025-06-15',
    familySituation: null,
    children: null,
    salary: { gross: '1850.000', since: '2026-12-01', previousGross: '1700.000' },
  },
  {
    number: '0042',
    fullName: 'Amira Ben Salah',
    hireDate: '2024-03-01',
    job: 'ACCOUNTANT',
    familySituation: 'SINGLE',
    children: 0,
    salary: { gross: '3000.000', since: '2026-11-01', previousGross: '2800.000' },
  },
  {
    number: '0055',
    fullName: 'Nour Ayari',
    hireDate: '2026-02-02',
    familySituation: 'SINGLE',
    children: 0,
    salary: { gross: '450.000', since: '2026-02-02' },
  },
  {
    number: '0061',
    fullName: 'Mehdi Karoui',
    hireDate: '2027-01-01',
    familySituation: 'SINGLE',
    children: 0,
    salary: { gross: '2700.000', since: '2027-01-01' },
  },
]

export type ReadinessCode = 'READY' | 'FAMILY_MISSING' | 'STARTS_LATER'

/** Is this person ready for the December run? Computed from the data, as the API will. */
export function readiness(employee: Employee, period = '2026-12'): ReadinessCode {
  if (employee.hireDate.slice(0, 7) > period) return 'STARTS_LATER'
  if (employee.familySituation === null || employee.children === null) return 'FAMILY_MISSING'
  return 'READY'
}

export function employeeByNumber(number: string): Employee | undefined {
  return EMPLOYEES.find((employee) => employee.number === number)
}
