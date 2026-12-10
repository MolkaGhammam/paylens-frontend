import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { RequireRole, SessionProvider } from './SessionContext'

function renderGuarded() {
  return render(
    <MemoryRouter initialEntries={['/payroll']}>
      <SessionProvider>
        <Routes>
          <Route path="/payroll" element={<RequireRole role="PAYROLL">payroll page</RequireRole>} />
          <Route path="/sign-in" element={<p>sign in page</p>} />
          <Route path="/hr/employees" element={<p>hr home</p>} />
        </Routes>
      </SessionProvider>
    </MemoryRouter>,
  )
}

afterEach(() => vi.unstubAllGlobals())

describe('Session', () => {
  it('sends a visitor without a token to sign in', () => {
    renderGuarded()
    expect(screen.getByText('sign in page')).toBeInTheDocument()
  })

  it('restores the person from a saved token on reload', async () => {
    sessionStorage.setItem('paylens.token', 'jwt')
    const me = { username: 'leila@medina-co.tn', fullName: 'Leila', fullNameAr: 'ليلى', role: 'PAYROLL' }
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json(me)),
    )
    renderGuarded()
    expect(await screen.findByText('payroll page')).toBeInTheDocument()
  })

  it('sends a person with another role to their own home', async () => {
    sessionStorage.setItem('paylens.token', 'jwt')
    const me = { username: 'karim@medina-co.tn', fullName: 'Karim', fullNameAr: 'كريم', role: 'HR' }
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json(me)),
    )
    renderGuarded()
    expect(await screen.findByText('hr home')).toBeInTheDocument()
  })

  it('drops an expired token and asks to sign in', async () => {
    sessionStorage.setItem('paylens.token', 'old')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{"code":"UNAUTHENTICATED"}', { status: 401 })),
    )
    renderGuarded()
    expect(await screen.findByText('sign in page')).toBeInTheDocument()
    expect(sessionStorage.getItem('paylens.token')).toBeNull()
  })
})
