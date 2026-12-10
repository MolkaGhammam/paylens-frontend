import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'

describe('HR employees screen', () => {
  it('counts the employees and lists each with number, status and gross', () => {
    renderApp('/hr/employees', 'karim')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('7 employees')
    const sarra = screen.getByRole('link', { name: /0031/ })
    expect(sarra).toHaveTextContent('0031')
    expect(sarra).toHaveTextContent('Family situation missing')
    expect(sarra).toHaveTextContent('1,850.000')
    expect(screen.getByRole('link', { name: /Mehdi Karoui/ })).toHaveTextContent('Starts 1 Jan 2027')
    expect(screen.getAllByText('Ready')).toHaveLength(5)
  })

  it('warns about the one person blocking December and links to the fix', async () => {
    renderApp('/hr/employees', 'karim')
    const alert = screen.getByRole('link', { name: /1 to fix before December payroll/ })
    expect(alert).toHaveTextContent('Sarra Mejri has no family situation.')
    await userEvent.click(alert)
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Sarra Mejri')
  })

  it('offers to add an employee', () => {
    renderApp('/hr/employees', 'karim')
    expect(screen.getByRole('link', { name: 'Add an employee' })).toHaveAttribute('href', '/hr/employees/new')
  })

  it('is for HR only', () => {
    renderApp('/hr/employees', 'amira')
    expect(screen.queryByText('Add an employee')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hello, Amira')
  })

  it('reads in French and Arabic', async () => {
    renderApp('/hr/employees', 'karim')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('7 employés')
    expect(screen.getByRole('link', { name: /0031/ })).toHaveTextContent('Situation familiale manquante')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByRole('link', { name: /0031/ })).toHaveTextContent('الوضعية العائلية ناقصة')
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
  })
})

describe('HR employee screen, Sarra Mejri', () => {
  it('shows the three sections and that the family situation is missing', () => {
    renderApp('/hr/employees/0031', 'karim')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sarra Mejri')
    const card = screen.getByText('Person').closest('.card') as HTMLElement
    expect(card).toHaveTextContent('0031')
    expect(card).toHaveTextContent('15 June 2025')
    expect(within(card).getAllByText('Missing')).toHaveLength(2)
    expect(card).toHaveTextContent('1,850.000 TND from 1 Dec 2026')
    expect(card).toHaveTextContent('Before1,700.000 TND')
    expect(screen.getByText(/December payroll is waiting for it/)).toBeInTheDocument()
  })

  it('has a way back to the list and an Edit link for each section', () => {
    renderApp('/hr/employees/0031', 'karim')
    expect(screen.getAllByRole('link', { name: 'Employees' }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: 'Edit' })).toHaveLength(3)
  })

  it('shows a complete employee without the warning', () => {
    renderApp('/hr/employees/0042', 'karim')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Amira Ben Salah')
    expect(screen.getByText('Single')).toBeInTheDocument()
    expect(screen.queryByText(/is waiting for it/)).not.toBeInTheDocument()
  })

  it('shows not found for an unknown employee', () => {
    renderApp('/hr/employees/9999', 'karim')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
