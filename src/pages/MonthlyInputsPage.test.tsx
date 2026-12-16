import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'

const row = (name: string) => screen.getByText(name).closest('.inputs__person') as HTMLElement

describe('Monthly inputs screen', () => {
  it('lists every employee of January with their inputs', () => {
    renderApp('/hr/inputs/2027-01', 'karim')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('5 inputs')
    expect(row('Hichem Jaziri')).toHaveTextContent('Expense reimbursement120.000')
    expect(row('Youssef Gharbi')).toHaveTextContent('Overtime10 h')
    expect(row('Sarra Mejri')).toHaveTextContent('Unpaid absence2 days')
    expect(row('Walid Chaabane')).toHaveTextContent('Leaves 15 Jan')
    expect(row('Mehdi Karoui')).toHaveTextContent('Joined 1 Jan')
    expect(row('Nour Ayari')).toHaveTextContent('—')
  })

  it('adds an input in two steps: the item, then its value', async () => {
    renderApp('/hr/inputs/2027-01', 'karim')
    await userEvent.click(screen.getByRole('button', { name: 'Add Nour Ayari' }))
    await userEvent.click(within(row('Nour Ayari')).getByRole('button', { name: 'Bonus' }))
    await userEvent.type(screen.getByLabelText('Bonus'), '150')
    expect(within(row('Nour Ayari')).getByText('TND')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(row('Nour Ayari')).toHaveTextContent('Bonus150.000')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('6 inputs')
  })

  it('refuses a value with too many decimals, in one short line', async () => {
    renderApp('/hr/inputs/2027-01', 'karim')
    await userEvent.click(screen.getByRole('button', { name: 'Edit Youssef Gharbi Overtime' }))
    const field = screen.getByLabelText('Overtime')
    await userEvent.clear(field)
    await userEvent.type(field, '10.125')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a number above 0, with at most 2 decimals.')
  })

  it('removes an input', async () => {
    renderApp('/hr/inputs/2027-01', 'karim')
    await userEvent.click(screen.getByRole('button', { name: 'Edit Amira Ben Salah Bonus' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }))
    expect(row('Amira Ben Salah')).not.toHaveTextContent('Bonus')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('4 inputs')
  })

  it('is read-only for an approved month', async () => {
    renderApp('/hr/inputs/2027-01', 'karim')
    await userEvent.click(screen.getByRole('button', { name: 'December 2026' }))
    expect(screen.getByText('December 2026 is approved and locked.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('0 inputs')
    expect(screen.queryByRole('button', { name: /^(Add|Edit)/ })).not.toBeInTheDocument()
  })

  it('reads in French and in Arabic, right to left', async () => {
    renderApp('/hr/inputs/2027-01', 'karim')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('5 éléments')
    expect(row('Sarra Mejri')).toHaveTextContent('Absence non payée2 jours')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
    expect(row('Amira Ben Salah')).toHaveTextContent('منحة500,000')
  })

  it('is for HR only', () => {
    renderApp('/hr/inputs/2027-01', 'leila')
    expect(screen.queryByText('Hichem Jaziri')).not.toBeInTheDocument()
  })
})
