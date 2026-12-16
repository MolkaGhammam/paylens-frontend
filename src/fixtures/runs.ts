import { difference, periodTotals } from './totals'

const totals = {
  '2026-11': periodTotals('2026-11'),
  '2026-12': periodTotals('2026-12'),
}

export const DECEMBER_RUN = {
  period: '2026-12',
  previousPeriod: '2026-11',
  employeeCount: totals['2026-12'].employeeCount,
  totalNet: totals['2026-12'].totalNet,
  difference: difference(totals['2026-11'].totalNet, totals['2026-12'].totalNet),
  employerCost: totals['2026-12'].employerCost,
  reason: { code: 'RAISE' as const, employeeName: 'Sarra Mejri', from: '1700.000', to: '1850.000' },
}
