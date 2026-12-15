import { useTranslation } from 'react-i18next'
import { estimateNet, validateGross } from '../estimate/estimateNet'
import type { FamilySituation } from './employees'

/** The gross typed so far: its error (once the user tried to go on) and the estimated net. */
export function useSalaryField(salary: string, tried: boolean, family: FamilySituation, children: number) {
  const { t } = useTranslation()
  const gross = validateGross(salary)
  const error =
    gross.error && (gross.error !== 'REQUIRED' || tried) ? t(`addEmployee.errors.${gross.error}`) : undefined
  const estimate = gross.value
    ? estimateNet({ gross: gross.value, headOfHousehold: family === 'HEAD_OF_HOUSEHOLD', children })
    : null
  return { value: gross.value, error, estimate }
}
