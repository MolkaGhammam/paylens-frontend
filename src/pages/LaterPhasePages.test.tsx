import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubApi } from '../test/stubApi'
import { stubRules } from '../test/stubRules'

describe('My details screen', () => {
  it('shows what HR holds about me, read-only', () => {
    renderApp('/me/details', 'amira')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('My details')
    const card = screen.getByText('Me').closest('.card') as HTMLElement
    expect(card).toHaveTextContent('Employee no.0042')
    expect(card).toHaveTextContent('JobAccountant, since 1 March 2024')
    expect(card).toHaveTextContent('SituationSingle')
    expect(card).toHaveTextContent('Children0')
    expect(card).toHaveTextContent('Monthly gross3,000.000 TND since 1 Nov 2026')
    expect(card).toHaveTextContent('Paid onlast working day of the month')
    expect(
      screen.getByText('Family situation changed? It can lower your tax. Tell HR (Karim Haddad).'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument()
  })

  it('is the second item of the employee navigation', () => {
    renderApp('/me/details', 'amira')
    expect(screen.getByRole('link', { name: 'My details' })).toHaveAttribute('aria-current', 'page')
  })

  it('reads in Arabic, right to left', async () => {
    renderApp('/me/details', 'amira')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('معطياتي')
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
    expect(screen.getByText(/محاسبة، منذ 1 مارس 2024/)).toBeInTheDocument()
  })
})

describe('Payroll rules screen', async () => {
  const row = (label: string) =>
    screen.getByRole('rowheader', { name: label }).closest('[role="row"]') as HTMLElement

  beforeEach(() => {
    stubRules()
  })

  it('shows versions 2026.1 and 2027.1 side by side, with their validity dates', async () => {
    renderApp('/payroll/rules', 'leila')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Payroll rules')
    const heads = await screen.findAllByRole('columnheader')
    expect(heads[1]).toHaveTextContent('2026.11 January to 31 December 2026')
    expect(heads[2]).toHaveTextContent('2027.11 January to 31 December 2027')
  })

  it('lists every rule with its value in each version', async () => {
    renderApp('/payroll/rules', 'leila')
    expect(await screen.findAllByRole('rowheader')).toHaveLength(9)
    expect(row('CNSS, employee')).toHaveTextContent('9.68%9.68%')
    expect(row('CNSS, employer')).toHaveTextContent('17.07%17.07%')
    expect(row('Professional expenses')).toHaveTextContent('10%, max 2,000.000 a year')
    expect(row('Family deductions')).toHaveTextContent('300.000 head of household, 100.000 per child (max 4)')
    expect(row('Income tax, IRPP')).toHaveTextContent('8 brackets, 0% to 40%')
    expect(row('Hours in a month')).toHaveTextContent('208 hours208 hours')
    expect(row('Overtime premium')).toHaveTextContent('+75%+75%')
    expect(row('Working days in a month')).toHaveTextContent('26 days26 days')
  })

  it('marks the one rule that changes: CSS goes from 0.5% to 1%', async () => {
    renderApp('/payroll/rules', 'leila')
    await screen.findAllByRole('rowheader')
    const css = row('Solidarity, CSS')
    expect(css).toHaveTextContent('0.5% if yearly income above 5,000.0001% if yearly income above 5,000.000')
    expect(css).toHaveClass('rules__row--changed')
    expect(row('CNSS, employee')).not.toHaveClass('rules__row--changed')
  })

  it('formats rates the French way', async () => {
    renderApp('/payroll/rules', 'leila')
    await screen.findAllByRole('rowheader')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getAllByRole('columnheader')[1]).toHaveTextContent('du 1 janvier au 31 décembre 2026')
    expect(row('CNSS, salarié')).toHaveTextContent('9,68 %')
  })

  it('says so when the rules cannot be read', async () => {
    stubApi({})
    renderApp('/payroll/rules', 'leila')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
})

describe('Users screen', () => {
  it('counts 9 people and shows the first six with their role', () => {
    renderApp('/admin/users', 'sami')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('9 people')
    expect(screen.getByText('Sami Mansour').closest('.row')).toHaveTextContent('sami@medina-co.tn')
    expect(screen.getByText('Sami Mansour').closest('.row')).toHaveTextContent('Admin')
    expect(screen.getByText('Leila Trabelsi').closest('.row')).toHaveTextContent('Payroll')
    expect(screen.getByText('Karim Haddad').closest('.row')).toHaveTextContent('HR')
    expect(screen.getByText('Amira Ben Salah').closest('.row')).toHaveTextContent('Employee')
    expect(screen.queryByText('Nour Ayari')).not.toBeInTheDocument()
  })

  it('"Show 3 more" shows the rest', async () => {
    renderApp('/admin/users', 'sami')
    await userEvent.click(screen.getByRole('button', { name: 'Show 3 more' }))
    for (const name of ['Walid Chaabane', 'Sarra Mejri', 'Nour Ayari']) {
      expect(screen.getByText(name)).toBeInTheDocument()
    }
    expect(screen.queryByRole('button', { name: /Show/ })).not.toBeInTheDocument()
  })

  it('states the segregation of duties and offers no editing', () => {
    renderApp('/admin/users', 'sami')
    expect(screen.getByText(/never the same person/)).toBeInTheDocument()
    expect(screen.queryByText('Invite someone')).not.toBeInTheDocument()
    expect(screen.queryByText('Change')).not.toBeInTheDocument()
  })

  it('is for the system admin only', () => {
    renderApp('/admin/users', 'leila')
    expect(screen.queryByText('9 people')).not.toBeInTheDocument()
  })
})

describe('Company screen', () => {
  it('shows the stored company details in labelled, read-only fields', () => {
    renderApp('/admin/company', 'sami')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Company settings')
    const name = screen.getByLabelText('Company name')
    expect(name).toHaveValue('Medina Co. SARL (demo company)')
    expect(name).toHaveAttribute('readonly')
    expect(screen.getByLabelText('CNSS employer no.')).toHaveValue('0000000-00')
    expect(screen.getByLabelText('Tax ID (matricule fiscal)')).toHaveValue('0000000/A/M/000')
  })

  it('marks French as the default language for new users', () => {
    renderApp('/admin/company', 'sami')
    const group = screen.getByRole('radiogroup', { name: 'Default language for new users' })
    expect(within(group).getByRole('radio', { name: 'Français' })).toHaveAttribute('aria-checked', 'true')
    expect(within(group).getByRole('radio', { name: 'English' })).toHaveAttribute('aria-checked', 'false')
  })

  it('has nothing to save', () => {
    renderApp('/admin/company', 'sami')
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument()
  })

  it('reads in Arabic, right to left', async () => {
    renderApp('/admin/company', 'sami')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('إعدادات الشركة')
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
  })
})
