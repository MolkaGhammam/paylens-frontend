import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubPayslips } from '../test/stubPayslips'

function setWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width })
  act(() => {
    window.dispatchEvent(new Event('resize'))
  })
}

beforeEach(() => {
  stubPayslips()
})

afterEach(() => setWidth(1024))

describe('Payslip screen, November', () => {
  it('shows the net pay on the door and the month', async () => {
    renderApp('/me/payslips/2026-11', 'amira')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('November 2026')
    expect(screen.getByText('Your net pay, TND')).toBeInTheDocument()
    expect(screen.getByText('2,161.884')).toBeInTheDocument()
    expect(screen.getByText('Paid 30 November')).toBeInTheDocument()
  })

  it('shows the three steps with official French terms', async () => {
    renderApp('/me/payslips/2026-11', 'amira')
    const gross = await screen.findByRole('button', { name: /Gross salary/ })
    expect(gross).toHaveTextContent('1Gross salarysalaire brut3,000.000')
    expect(screen.getByRole('button', { name: /Social security/ })).toHaveTextContent('CNSS−290.400')
    expect(screen.getByRole('button', { name: /Taxes withheld/ })).toHaveTextContent(
      'retenue IRPP + CSS−547.716',
    )
  })

  it('opens the taxes step first, and "Why?" changes with the step', async () => {
    renderApp('/me/payslips/2026-11', 'amira')
    const why = await screen.findByRole('region', { name: 'Why these amounts' })
    expect(why).toHaveTextContent('Income tax, IRPP535.001')
    expect(why).toHaveTextContent('Solidarity contribution, CSS12.715')
    expect(why).toHaveTextContent('On yearly taxable income of30,515.200')
    await userEvent.click(screen.getByRole('button', { name: /Social security/ }))
    expect(screen.getByRole('region', { name: 'Why these amounts' })).toHaveTextContent(
      '3,000.000 × 9.68%290.400',
    )
    expect(screen.getByRole('button', { name: /Social security/ })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: /Gross salary/ }))
    expect(screen.getByRole('region', { name: 'Why these amounts' })).toHaveTextContent('Full month')
  })

  it('states the rule version and the calculation time in Tunis', async () => {
    renderApp('/me/payslips/2026-11', 'amira')
    expect(await screen.findByText(/Rules 2026.1/)).toHaveTextContent(
      'Rules 2026.1 · calculated 26 Nov at 11:30 · saved, never recalculated',
    )
  })

  it('switches month with the toggle', async () => {
    renderApp('/me/payslips/2026-11', 'amira')
    const toggle = await screen.findByRole('group', { name: 'Month' })
    expect(await within(toggle).findByRole('button', { name: 'Nov' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(within(toggle).getByRole('button', { name: 'Oct' }))
    expect(await screen.findByText('2,037.628')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('October 2026')
    expect(screen.getByText(/calculated 27 Oct at 15:05/)).toBeInTheDocument()
  })
})

describe('Payslip screen, December (not approved)', () => {
  it('says not ready and shows no amounts', async () => {
    renderApp('/me/payslips/2026-12', 'amira')
    expect(await screen.findByText('Not ready')).toBeInTheDocument()
    expect(screen.getByText('waiting for approval')).toBeInTheDocument()
    expect(screen.getByText('Not ready yet')).toBeInTheDocument()
    expect(
      screen.getByText(/Your December payslip appears here once payroll approves it/),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Gross salary/ })).not.toBeInTheDocument()
  })
})

describe('Payslip screen, other cases', () => {
  it('shows the not-found page for a month that does not exist', async () => {
    renderApp('/me/payslips/2025-01', 'amira')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })

  it('reads right to left in Arabic with the Arabic terms and numbers', async () => {
    renderApp('/me/payslips/2026-11', 'amira')
    await screen.findByText('2,161.884')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('نوفمبر 2026')
    expect(screen.getByText('2.161,884')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /الأجر الخام/ })).toHaveTextContent('salaire brut')
  })

  it('uses the phone layout at 390px: steps are rows that open on tap', async () => {
    setWidth(390)
    renderApp('/me/payslips/2026-11', 'amira')
    expect(await screen.findByText('November 2026 · net pay, TND')).toBeInTheDocument()
    expect(screen.getByText(/Tap a step for details · rules 2026.1/)).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Month' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Why these amounts' })).not.toBeInTheDocument()
    const taxes = screen.getByRole('button', { name: /Taxes withheld/ })
    expect(taxes).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(taxes)
    expect(taxes).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('region', { name: 'Why these amounts' })).toHaveTextContent(
      'Income tax, IRPP535.001',
    )
  })
})
