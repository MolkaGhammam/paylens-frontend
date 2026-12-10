import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'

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

describe('Payroll rules screen', () => {
  it('shows version 2026.1 and its validity dates', () => {
    renderApp('/payroll/rules', 'leila')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Payroll rules')
    expect(screen.getByText(/in force from/)).toHaveTextContent(
      'Version 2026.1, in force from 1 January to 31 December 2026.',
    )
  })

  it('lists the six rules with their 2026 values', () => {
    renderApp('/payroll/rules', 'leila')
    const rows = screen.getAllByText(/CNSS|Professional|Family|Income tax|Solidarity/, {
      selector: '.rules__label',
    })
    expect(rows).toHaveLength(6)
    const card = rows[0].closest('.card') as HTMLElement
    expect(card).toHaveTextContent('CNSS, employee9.68%')
    expect(card).toHaveTextContent('CNSS, employer17.07%')
    expect(card).toHaveTextContent('Professional expenses10%, max 2,000.000 a year')
    expect(card).toHaveTextContent('Family deductions300.000 head of household, 100.000 per child (max 4)')
    expect(card).toHaveTextContent('Income tax, IRPP8 brackets, 0% to 40%')
    expect(card).toHaveTextContent('Solidarity, CSS0.5% if yearly income above 5,000.000')
  })

  it('says where the rates come from and when the next version starts', () => {
    renderApp('/payroll/rules', 'leila')
    expect(screen.getByText(/Source: Loi de finances 2026/)).toHaveTextContent(
      'Version 2027.1 starts 1 January 2027, with CSS at 1%.',
    )
  })

  it('formats rates the French way', async () => {
    renderApp('/payroll/rules', 'leila')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByText(/en vigueur du/)).toHaveTextContent('en vigueur du 1 janvier au 31 décembre 2026')
    expect(screen.getByText('CNSS, salarié').closest('.row')).toHaveTextContent('9,68 %')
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
