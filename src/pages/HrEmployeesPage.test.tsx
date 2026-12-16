import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubApi } from '../test/stubApi'
import { API_EMPLOYEES, stubEmployees } from '../test/stubEmployees'

beforeEach(() => stubEmployees())

describe('HR employees screen', () => {
  it('counts the employees and lists each with number, status and gross', async () => {
    renderApp('/hr/employees', 'karim')
    expect(await screen.findByRole('heading', { name: '7 employees' })).toBeInTheDocument()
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
    const alert = await screen.findByRole('link', { name: /1 to fix before December payroll/ })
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
    await screen.findByRole('heading', { name: '7 employees' })
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('7 employés')
    expect(screen.getByRole('link', { name: /0031/ })).toHaveTextContent('Situation familiale manquante')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByRole('link', { name: /0031/ })).toHaveTextContent('الوضعية العائلية ناقصة')
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
  })
})

describe('HR employee screen, Sarra Mejri', () => {
  it('shows the three sections and that the family situation is missing', async () => {
    renderApp('/hr/employees/0031', 'karim')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Sarra Mejri')
    const card = screen.getByText('Person').closest('.card') as HTMLElement
    expect(card).toHaveTextContent('0031')
    expect(card).toHaveTextContent('15 June 2025')
    expect(within(card).getAllByText('Missing')).toHaveLength(2)
    expect(card).toHaveTextContent('1,850.000 TND from 1 Dec 2026')
    expect(card).toHaveTextContent('Before1,700.000 TND')
    expect(screen.getByText(/December payroll is waiting for it/)).toBeInTheDocument()
  })

  it('has a way back to the list and an Edit link for each section', async () => {
    renderApp('/hr/employees/0031', 'karim')
    const edits = await screen.findAllByRole('link', { name: 'Edit' })
    expect(screen.getAllByRole('link', { name: 'Employees' }).length).toBeGreaterThan(0)
    expect(edits.map((link) => link.getAttribute('href'))).toEqual([
      '/hr/employees/0031/edit?step=1',
      '/hr/employees/0031/edit?step=2',
      '/hr/employees/0031/edit?step=3',
    ])
  })

  it('shows a complete employee without the warning', async () => {
    renderApp('/hr/employees/0042', 'karim')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Amira Ben Salah')
    expect(screen.getByText('Single')).toBeInTheDocument()
    expect(screen.queryByText(/is waiting for it/)).not.toBeInTheDocument()
  })

  it('shows not found for an unknown employee', async () => {
    renderApp('/hr/employees/9999', 'karim')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })

  it('says it in one line when the list cannot load', async () => {
    stubApi({ 'GET /api/employees': { status: 500, body: {} } })
    renderApp('/hr/employees', 'karim')
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Try again.')
  })
})

describe('HR employee screen, Phase 2', () => {
  const walid = API_EMPLOYEES.find((e) => e.number === '0023')!

  it('shows "Leaves 15 Jan" in the list for someone with a leaving date', async () => {
    stubEmployees({ 'GET /api/employees': { body: [{ ...walid, endDate: '2027-01-15' }] } })
    renderApp('/hr/employees', 'karim')
    expect(await screen.findByText('Leaves 15 Jan')).toBeInTheDocument()
  })

  it('saves a leaving date and shows it', async () => {
    let saved: unknown = null
    stubEmployees({
      'GET /api/employees/0023': () => ({ body: { ...walid, endDate: saved } }),
      'PUT /api/employees/0023/end-date': (body) => {
        saved = (body as { endDate: string }).endDate
        return { body: { ...walid, endDate: saved } }
      },
    })
    renderApp('/hr/employees/0023', 'karim')
    const date = await screen.findByLabelText('Leaving date')
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-disabled', 'true')
    fireEvent.change(date, { target: { value: '2027-01-15' } })
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Leaves 15 Jan')).toBeInTheDocument()
    expect(saved).toBe('2027-01-15')
  })

  it('says why a leaving date is refused', async () => {
    stubEmployees({
      'PUT /api/employees/0023/end-date': { status: 409, body: { code: 'END_DATE_IN_LOCKED_PERIOD' } },
    })
    renderApp('/hr/employees/0023', 'karim')
    fireEvent.change(await screen.findByLabelText('Leaving date'), { target: { value: '2026-11-20' } })
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('This date falls in an approved month.')
  })

  it('lists a raise that starts mid-month as its own row', async () => {
    const salaries = [
      { gross: '3300.000', from: '2027-01-16' },
      { gross: '3000.000', from: '2027-01-01' },
    ]
    stubEmployees({ 'GET /api/employees/0023': { body: { ...walid, salaries } } })
    renderApp('/hr/employees/0023', 'karim')
    expect(await screen.findByText('16 January 2027')).toBeInTheDocument()
    expect(screen.getByText('16 January 2027').closest('.detail__row')).toHaveTextContent('3,300.000 TND')
    expect(screen.getByText('1 January 2027').closest('.detail__row')).toHaveTextContent('3,000.000 TND')
  })
})
