import { render, screen } from '@testing-library/react'
import { grossWhy } from '../payslips/lines'
import type { Payslip, PayslipLine } from '../payslips/payslips'
import { WhyList } from './WhyList'

const line = (code: PayslipLine['code'], amount: string, inputs: Record<string, unknown> = {}) =>
  ({ code, section: 'EARNINGS', amount, inputs }) as PayslipLine

const lines = [
  line('BASE_SALARY', '3154.839', {
    segments: [
      { from: '2027-01-01', to: '2027-01-15', salary: '3000.000', days: 15 },
      { from: '2027-01-16', to: '2027-01-31', salary: '3300.000', days: 16 },
    ],
  }),
  line('OVERTIME', '252.404', { hours: '10.00', salary: '3000.000', hoursPerMonth: '208', factor: '1.75' }),
  line('UNPAID_ABSENCE', '-142.308', { days: '2.00', salary: '1850.000', daysPerMonth: '26' }),
]

describe('WhyList, gross with Phase 2 lines', () => {
  it('writes each formula with the stored numbers', () => {
    const payslip = { daysPaid: 31, daysInPeriod: 31 } as Payslip
    render(<WhyList items={grossWhy(payslip, lines)} label="Why" />)
    const why = screen.getByRole('region', { name: 'Why' })
    expect(why).toHaveTextContent('Base salary3,154.839')
    expect(why).toHaveTextContent('3,000.000 × 15 ÷ 31 + 3,300.000 × 16 ÷ 31')
    expect(why).toHaveTextContent('Overtime252.404')
    expect(why).toHaveTextContent('10 h × 3,000.000 ÷ 208 × 1.75 = 252.404')
    expect(why).toHaveTextContent('Unpaid absence−142.308')
    expect(why).toHaveTextContent('2 days × 1,850.000 ÷ 26 = 142.308')
  })
})
