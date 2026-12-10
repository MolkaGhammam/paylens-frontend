import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'

describe('Payroll runs screen', () => {
  it('lists December as a draft with one employee to fix, then the approved months', () => {
    renderApp('/payroll/runs', 'leila')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Payroll runs')
    const december = screen.getByRole('link', { name: /December 2026/ })
    expect(december).toHaveTextContent('Draft · 1 employee to fix')
    expect(december).toHaveTextContent('—')
    const november = screen.getByRole('link', { name: /November 2026/ })
    expect(november).toHaveTextContent('Approved 27 Nov')
    expect(november).toHaveTextContent('11,315.153')
    expect(screen.getByRole('link', { name: /October 2026/ })).toHaveTextContent('11,190.897')
    expect(screen.getByRole('link', { name: /September 2026/ })).toHaveTextContent('Approved 29 Sep')
    expect(screen.getByText(/January 2027 opens once December is approved/)).toBeInTheDocument()
  })

  it('continues December', async () => {
    renderApp('/payroll/runs', 'leila')
    await userEvent.click(screen.getByRole('link', { name: 'Continue December' }))
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('December 2026')
  })

  it('opens the history of an approved month', async () => {
    renderApp('/payroll/runs', 'leila')
    await userEvent.click(screen.getByRole('link', { name: /November 2026/ }))
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('November history')
  })

  it('is for the payroll administrator only', () => {
    renderApp('/payroll/runs', 'karim')
    expect(screen.queryByText('Continue December')).not.toBeInTheDocument()
  })

  it('reads in French with the right plural, and in Arabic', async () => {
    renderApp('/payroll/runs', 'leila')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByRole('link', { name: /Décembre 2026/ })).toHaveTextContent(
      'Brouillon · 1 employé à corriger',
    )
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByRole('link', { name: /ديسمبر 2026/ })).toHaveTextContent('مسودة · موظف واحد للتصحيح')
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
  })
})
