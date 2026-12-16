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

  it('compares with October and says why', async () => {
    renderApp('/me/payslips/2026-11', 'amira')
    expect(await screen.findByText(/compared with October/)).toHaveTextContent(
      '+124.256 compared with October: your salary went from 2,800.000 to 3,000.000 on 1 November.',
    )
  })

  it('says nothing to compare when the month before has no payslip', async () => {
    renderApp('/me/payslips/2026-10', 'amira')
    expect(await screen.findByText('2,037.628')).toBeInTheDocument()
    expect(screen.queryByText(/compared with/)).not.toBeInTheDocument()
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

  it('shows how income tax was calculated, from what was stored', async () => {
    renderApp('/me/payslips/2026-11', 'amira')
    const why = await screen.findByRole('region', { name: 'Why these amounts' })
    expect(within(why).queryByText(/valid from/)).not.toBeInTheDocument()
    await userEvent.click(within(why).getByRole('button', { name: 'Show the calculation' }))
    expect(why).toHaveTextContent('Rules 2026.1, valid from 1 January 2026')
    const irpp = within(why).getByRole('region', { name: 'Income tax (IRPP)' })
    expect(irpp).toHaveTextContent('Yearly income after CNSS32,515.200')
    expect(irpp).toHaveTextContent('Professional expenses−2,000.000')
    expect(irpp).toHaveTextContent('Family deduction0.000')
    expect(irpp).toHaveTextContent('Yearly taxable income30,515.200')
    expect(irpp).toHaveTextContent('From 30,000.000 to 40,000.000 at 33%170.016')
    expect(irpp).toHaveTextContent('Yearly tax6,420.016')
    expect(irpp).toHaveTextContent('This month535.001')
    expect(irpp).toHaveTextContent(/yearly tax ÷ 12, rounded to the millime/)
    const css = within(why).getByRole('region', { name: 'Social solidarity contribution (CSS)' })
    expect(css).toHaveTextContent('Not due up to5,000.000')
    expect(css).toHaveTextContent('Rate0.5%')
    expect(css).toHaveTextContent('This month12.715')
  })

  it('explains social security with its stored rate, in French', async () => {
    renderApp('/me/payslips/2026-11', 'amira')
    await userEvent.click(await screen.findByRole('button', { name: /Social security/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    await userEvent.click(screen.getByRole('button', { name: 'Voir le calcul' }))
    const cnss = screen.getByRole('region', { name: 'Cotisation salariale CNSS' })
    expect(cnss).toHaveTextContent('Taux9,68 %')
    expect(cnss).toHaveTextContent('Salaire brut × taux, arrondi au millime.')
    expect(screen.getByText(/Règles 2026.1, en vigueur depuis le/)).toBeInTheDocument()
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
    expect(screen.getByText(/مقارنة بأكتوبر/)).toHaveTextContent(
      '+124,256 مقارنة بأكتوبر: ارتفع أجرك من 2.800,000 إلى 3.000,000 منذ 1 نوفمبر.',
    )
    expect(screen.getByRole('button', { name: /الأجر الخام/ })).toHaveTextContent('salaire brut')
    await userEvent.click(screen.getByRole('button', { name: 'عرض طريقة الحساب' }))
    expect(screen.getByRole('region', { name: 'الضريبة على الدخل (IRPP)' })).toHaveTextContent(
      'الدخل السنوي الخاضع للضريبة30.515,200',
    )
  })

  it('uses the phone layout at 390px: steps are rows that open on tap', async () => {
    setWidth(390)
    renderApp('/me/payslips/2026-11', 'amira')
    expect(await screen.findByText('November 2026 · net pay, TND')).toBeInTheDocument()
    expect(screen.getByText(/Tap a step for details · rules 2026.1/)).toBeInTheDocument()
    expect(screen.getByText(/your raise from 1 November/)).toBeInTheDocument()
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
