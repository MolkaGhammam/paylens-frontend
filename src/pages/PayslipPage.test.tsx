import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubCorrectedJanuary, stubJanuaryPayslip, stubPayslips } from '../test/stubPayslips'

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
    expect(why).toHaveTextContent('Solidarity contribution, CSS 0.5% (rules 2026.1)12.715')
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

describe('Payslip screen, January 2027', () => {
  const why = () => screen.getByRole('region', { name: 'Why these amounts' })

  it('adds the bonus to gross and taxes it once', async () => {
    stubJanuaryPayslip('amira')
    renderApp('/me/payslips/2027-01', 'amira')
    expect(await screen.findByText('2,447.226')).toBeInTheDocument()
    expect(why()).toHaveTextContent('Income tax, IRPP684.029')
    expect(why()).toHaveTextContent('535.001 on your salary + 149.028 on your bonus, taxed once')
    expect(why()).toHaveTextContent('Solidarity contribution, CSS 1% (rules 2027.1)29.945')
    await userEvent.click(screen.getByRole('button', { name: /Gross salary/ }))
    expect(screen.getByRole('button', { name: /Gross salary/ })).toHaveTextContent('3,500.000')
    expect(why()).toHaveTextContent('Bonus500.000')
  })

  it('shows the one-off split in the calculation', async () => {
    stubJanuaryPayslip('amira')
    renderApp('/me/payslips/2027-01', 'amira')
    await screen.findByText('2,447.226')
    await userEvent.click(screen.getByRole('button', { name: 'Show the calculation' }))
    const irpp = screen.getByRole('region', { name: 'Income tax (IRPP)' })
    expect(irpp).toHaveTextContent('Tax on the salary, this month535.001')
    expect(irpp).toHaveTextContent('Tax on the one-off amounts149.028')
    expect(irpp).toHaveTextContent(/taxed once, at your rate/)
  })

  it('pays a leaver for the days employed, and takes the advance back after tax', async () => {
    stubJanuaryPayslip('walid')
    renderApp('/me/payslips/2027-01', 'amira')
    expect(await screen.findByText('757.939')).toBeInTheDocument()
    expect(screen.getByText(/After tax/).closest('.payslip__after')).toHaveTextContent(
      'After tax · Salary advance−200.000',
    )
    await userEvent.click(screen.getByRole('button', { name: /Gross salary/ }))
    expect(why()).toHaveTextContent('Base salary1,161.290')
    expect(why()).toHaveTextContent('15 of 31 days paid: 2,400.000 × 15 ÷ 31')
  })

  it('reads in French and Arabic', async () => {
    stubJanuaryPayslip('walid')
    renderApp('/me/payslips/2027-01', 'amira')
    await screen.findByText('757.939')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByText(/Après impôt/).closest('.payslip__after')).toHaveTextContent('Avance sur salaire')
    await userEvent.click(screen.getByRole('button', { name: /Salaire brut/ }))
    expect(document.querySelector('.why')).toHaveTextContent('15 jours payés sur 31')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByText(/بعد الضريبة/).closest('.payslip__after')).toHaveTextContent('تسبقة على الأجر')
    expect(document.querySelector('.why')).toHaveTextContent('15 من 31 يومًا خالصة')
  })
})

describe('Payslip screen, January corrected', () => {
  beforeEach(() => {
    stubCorrectedJanuary()
  })

  it('opens on the corrected version and says what changed and when it was paid', async () => {
    renderApp('/me/payslips/2027-01', 'amira')
    expect(await screen.findByText('2,566.447')).toBeInTheDocument()
    expect(screen.getByText('Paid 31 Jan + 5 Feb')).toBeInTheDocument()
    expect(screen.getByText(/Corrected on 4 February: your bonus is/)).toHaveTextContent(
      'Corrected on 4 February: your bonus is 700.000, not 500.000. The difference, +119.221, was paid on 5 February.',
    )
    expect(screen.getByRole('button', { name: 'Corrected 4 Feb' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Original 28 Jan' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('lists every line that moved, with what it was on the original', async () => {
    renderApp('/me/payslips/2027-01', 'amira')
    const changed = await screen.findByRole('region', { name: 'What changed' })
    expect(within(changed).getByText(/Bonus · Was 500\.000 on the original payslip/)).toBeInTheDocument()
    expect(within(changed).getByText(/Net pay · Was 2,447\.226 on the original payslip/)).toBeInTheDocument()
    expect(changed).toHaveTextContent('+200.000')
    expect(changed).toHaveTextContent('+119.221')
    expect(within(changed).queryByText(/Base salary|Gross/)).not.toBeInTheDocument()
  })

  it('shows the original with a note that it was corrected, one click away', async () => {
    renderApp('/me/payslips/2027-01', 'amira')
    await userEvent.click(await screen.findByRole('button', { name: 'Original 28 Jan' }))
    expect(await screen.findByText('2,447.226')).toBeInTheDocument()
    expect(
      screen.getByText('This is the original payslip of 28 January. It was corrected on 4 February.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'What changed' })).not.toBeInTheDocument()
    expect(screen.getByText('Paid 31 January')).toBeInTheDocument()
  })

  it('offers the corrected payslip as a PDF and the original as another', async () => {
    renderApp('/me/payslips/2027-01', 'amira')
    const download = await screen.findByRole('link', { name: 'Download PDF' })
    expect(download).toHaveAttribute('href', '/me/payslips/2027-01/print?version=1&print=1')
    await userEvent.click(screen.getByRole('button', { name: 'Original 28 Jan' }))
    await screen.findByText('2,447.226')
    expect(screen.getByRole('link', { name: 'Download PDF' })).toHaveAttribute(
      'href',
      '/me/payslips/2027-01/print?version=0&print=1',
    )
  })

  it('has no switch when the month was never corrected', async () => {
    stubPayslips()
    renderApp('/me/payslips/2026-11', 'amira')
    await screen.findByText('2,161.884')
    expect(screen.queryByRole('group', { name: 'Version' })).not.toBeInTheDocument()
  })
})
