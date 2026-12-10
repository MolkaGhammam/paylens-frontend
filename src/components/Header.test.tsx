import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { PEOPLE } from '../fixtures/people'
import i18n from '../i18n'
import { SessionProvider } from '../session/SessionContext'
import { Header } from './Header'

function renderHeader(personId: string | null) {
  const person = PEOPLE.find((p) => p.id === personId) ?? null
  return render(
    <MemoryRouter initialEntries={['/me']}>
      <SessionProvider initial={person}>
        <Header />
      </SessionProvider>
    </MemoryRouter>,
  )
}

describe('Header', () => {
  it('shows the employee navigation and the name', () => {
    renderHeader('amira')
    expect(screen.getByRole('link', { name: 'My payslips' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'My details' })).toBeInTheDocument()
    expect(screen.getByText(/Amira Ben Salah/)).toBeInTheDocument()
  })

  it('shows the payroll navigation for the payroll administrator', () => {
    renderHeader('leila')
    for (const name of ['Payroll runs', 'History', 'Rules']) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument()
    }
  })

  it('shows the person their name in Arabic when the interface is Arabic', async () => {
    renderHeader('amira')
    await i18n.changeLanguage('ar')
    expect(await screen.findByText(/أميرة بن صالح/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'كشوف أجري' })).toBeInTheDocument()
  })

  it('signs out', async () => {
    renderHeader('amira')
    await userEvent.click(screen.getByRole('link', { name: 'Sign out' }))
    expect(screen.queryByText(/Amira Ben Salah/)).not.toBeInTheDocument()
  })

  it('shows only brand and language when nobody is signed in', () => {
    renderHeader(null)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument()
  })
})
