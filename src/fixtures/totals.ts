import { estimateEmployerCost, estimateNet, toDecimal, toMillimes } from '../estimate/estimateNet'
import { readiness } from '../employees/employees'
import { EMPLOYEES, employeeByNumber, type Employee } from './employees'

/** The salary in force on the first day of the period, or null when the person is not paid yet. */
function grossOn(employee: Employee, period: string): string | null {
  if (employee.hireDate.slice(0, 7) > period) return null
  const { gross, since, previousGross } = employee.salary
  return since <= `${period}-01` ? gross : (previousGross ?? null)
}

/** A person with no family situation yet counts as single, as the engine will until HR fills it in. */
export function netOn(employee: Employee, period: string): string | null {
  const gross = grossOn(employee, period)
  if (gross === null) return null
  const headOfHousehold = employee.familySituation === 'HEAD_OF_HOUSEHOLD'
  return estimateNet({ gross, headOfHousehold, children: employee.children ?? 0 })
}

export function amiraNet(period: string): string {
  return netOn(employeeByNumber('0042')!, period)!
}

export function periodTotals(period: string) {
  const paid = EMPLOYEES.filter((e) => readiness(e, period) !== 'STARTS_LATER')
  const sum = (amounts: (string | null)[]) =>
    toDecimal(amounts.reduce((total, a) => total + toMillimes(a ?? '0'), 0))
  return {
    employeeCount: paid.length,
    totalNet: sum(paid.map((e) => netOn(e, period))),
    employerCost: sum(paid.map((e) => estimateEmployerCost(grossOn(e, period)!))),
  }
}

export function difference(from: string, to: string): string {
  return toDecimal(toMillimes(to) - toMillimes(from))
}
