import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { PEOPLE } from '../fixtures/people'
import { SessionProvider } from '../session/SessionContext'
import { renderApp } from '../test/renderApp'
import { SignInPage } from './SignInPage'

function Arrived() {
  return <p>arrived at {useLocation().pathname}</p>
}

function renderSignIn() {
  return render(
    <MemoryRouter initialEntries={['/sign-in']}>
      <SessionProvider>
        <Routes>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="*" element={<Arrived />} />
        </Routes>
      </SessionProvider>
    </MemoryRouter>,
  )
}

function stubApi() {
  const fetchStub = vi.fn(async (_path: string, init: RequestInit) => {
    const { username, password } = JSON.parse(String(init.body)) as { username: string; password: string }
    const person = PEOPLE.find((p) => p.username === username)
    if (!person || password !== 'password')
      return new Response('{"code":"INVALID_CREDENTIALS"}', { status: 401 })
    return Response.json({ token: 'jwt', user: person })
  })
  vi.stubGlobal('fetch', fetchStub)
  return fetchStub
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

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
    stubApi()
    renderSignIn()
    await userEvent.click(screen.getByRole('button', { name }))
    expect(await screen.findByText(`arrived at ${home}`)).toBeInTheDocument()
  })

  it('the main button sends the typed email and password to the API', async () => {
    const fetchStub = stubApi()
    renderSignIn()
    const email = screen.getByLabelText('Email')
    await userEvent.clear(email)
    await userEvent.type(email, 'leila@medina-co.tn')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('arrived at /payroll/runs')).toBeInTheDocument()
    expect(fetchStub.mock.calls[0][0]).toBe('/api/auth/login')
    expect(sessionStorage.getItem('paylens.token')).toBe('jwt')
  })

  it('shows one short line when the password is wrong', async () => {
    stubApi()
    renderSignIn()
    const password = screen.getByLabelText('Password')
    await userEvent.clear(password)
    await userEvent.type(password, 'not-it')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Wrong email or password.')
    expect(sessionStorage.getItem('paylens.token')).toBeNull()
    expect(alert.closest('.field')).toBeNull()
    expect(screen.getByLabelText('Email')).not.toHaveAttribute('aria-invalid')
    expect(screen.getByLabelText('Password')).not.toHaveAttribute('aria-invalid')
  })

  it('asks for the email, then the password, when they are empty', async () => {
    const fetchStub = stubApi()
    renderSignIn()
    await userEvent.clear(screen.getByLabelText('Email'))
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your email')
    await userEvent.type(screen.getByLabelText('Email'), 'amira@medina-co.tn')
    await userEvent.clear(screen.getByLabelText('Password'))
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your password')
    expect(fetchStub).not.toHaveBeenCalled()
  })

  it('shows the lock message after too many attempts', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{"code":"ACCOUNT_LOCKED"}', { status: 429 })),
    )
    renderSignIn()
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Too many attempts. Try again in 15 minutes.')
  })

  it('disables every button and says "Signing in…" while waiting', async () => {
    let answer: (response: Response) => void = () => {}
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>((resolve) => (answer = resolve))),
    )
    renderSignIn()
    await userEvent.click(screen.getByRole('button', { name: 'Karim (HR)' }))
    expect(screen.getByRole('button', { name: 'Signing in…' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Amira' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Sign in' })).toHaveAttribute('aria-disabled', 'true')
    answer(new Response('{"code":"INVALID_CREDENTIALS"}', { status: 401 }))
    expect(await screen.findByRole('button', { name: 'Karim (HR)' })).toBeEnabled()
  })

  it('the form button also says "Signing in…" and ignores a second click', async () => {
    let calls = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(() => (calls++, new Promise<Response>(() => {}))),
    )
    renderSignIn()
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await userEvent.click(screen.getByRole('button', { name: 'Signing in…' }))
    expect(calls).toBe(1)
  })

  it('has no demo buttons and no prefilled password outside development', () => {
    vi.stubEnv('DEV', false)
    renderSignIn()
    expect(screen.queryByText('Demo: sign in as')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Amira' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue('')
    expect(screen.getByLabelText('Password')).toHaveValue('')
  })

  it('says so when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network')))
    renderSignIn()
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('The server cannot be reached.')
  })
})
