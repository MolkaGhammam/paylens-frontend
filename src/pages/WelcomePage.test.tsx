import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import i18n from '../i18n'
import { renderApp } from '../test/renderApp'

describe('Welcome screen', () => {
  it('shows the promise, the door with November net pay, and the three roles', () => {
    renderApp('/')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your pay,explained.')
    expect(screen.getByText('Net pay, November')).toBeInTheDocument()
    expect(screen.getByText('2,161.884')).toBeInTheDocument()
    for (const role of ['HR', 'Payroll', 'Employees']) {
      expect(screen.getByText(role)).toBeInTheDocument()
    }
  })

  it('has two ways in to sign in', () => {
    renderApp('/')
    const links = screen.getAllByRole('link', { name: 'Sign in' })
    expect(links).toHaveLength(2)
    for (const link of links) expect(link).toHaveAttribute('href', '/sign-in')
  })

  it('switches to French', async () => {
    renderApp('/')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Votre paie,expliquée.')
    expect(screen.getByText('Net à payer, novembre')).toBeInTheDocument()
    expect(screen.getByText('2 161,884', { normalizer: (text) => text })).toBeInTheDocument()
  })

  it('mirrors for Arabic', async () => {
    renderApp('/')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('أجرك،بكلّ وضوح.')
    expect(screen.getByText('2.161,884')).toBeInTheDocument()
    await i18n.changeLanguage('en')
  })
})
