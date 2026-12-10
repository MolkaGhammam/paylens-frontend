import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { SessionProvider } from '../session/SessionContext'
import { renderApp } from '../test/renderApp'
import { SignInPage } from './SignInPage'

function Arrived() {
  return <p>arrived at {useLocation().pathname}</p>
}


describe('Sign in screen', () => {
  it('shows the door, the form with labelled inputs and the language switch', () => {
    renderApp('/sign-in')
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue('amira@medina-co.tn')
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument()
    expect(screen.getByText('Welcome to')).toBeInTheDocument()
  })

  it.each([
    ['Amira', '/me'],
    ['Karim (HR)', '/hr/employees'],
    ['Leila (payroll)', '/payroll/runs'],
    ['Sami (admin)', '/admin/users'],
  ])('signing in as %s goes to %s', async (name, home) => {
    render(
      <MemoryRouter initialEntries={['/sign-in']}>
        <SessionProvider>
          <Routes>
            <Route path="/sign-in" element={<SignInPage />} />
            <Route path="*" element={<Arrived />} />
          </Routes>
        </SessionProvider>
      </MemoryRouter>,
    )
    await userEvent.click(screen.getByRole('button', { name }))
    expect(await screen.findByText(`arrived at ${home}`)).toBeInTheDocument()
  })

  it('the main button signs in the person whose email is typed', async () => {
    render(
      <MemoryRouter initialEntries={['/sign-in']}>
        <SessionProvider>
          <Routes>
            <Route path="/sign-in" element={<SignInPage />} />
            <Route path="*" element={<Arrived />} />
          </Routes>
        </SessionProvider>
      </MemoryRouter>,
    )
    const email = screen.getByLabelText('Email')
    await userEvent.clear(email)
    await userEvent.type(email, 'leila@medina-co.tn')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('arrived at /payroll/runs')).toBeInTheDocument()
  })

  it('refuses an email that is not a demo person', async () => {
    renderApp('/sign-in')
    const email = screen.getByLabelText('Email')
    await userEvent.clear(email)
    await userEvent.type(email, 'nobody@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Use one of the demo people below.')
  })
})
