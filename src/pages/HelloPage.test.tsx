import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { HelloPage } from './HelloPage'

const NARROW_NBSP = String.fromCharCode(0x202f)

const hello = {
  companyName: 'Medina Co. SARL (demo company)',
  currency: 'TND',
  defaultLanguage: 'fr',
  messageCode: 'HELLO',
}

function mockApi(ok = true) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok, status: ok ? 200 : 500, json: () => Promise.resolve(hello) }),
  )
}

afterEach(() => vi.unstubAllGlobals())

describe('HelloPage', () => {
  it('shows the company read through the API, in English', async () => {
    mockApi()
    render(<HelloPage />)
    expect(
      await screen.findByRole('heading', { name: 'Hello, Medina Co. SARL (demo company)' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Everything is connected.')).toBeInTheDocument()
    expect(screen.getByText('2,161.884')).toBeInTheDocument()
  })

  it('switches to French and formats the amount the French way', async () => {
    mockApi()
    render(<HelloPage />)
    await screen.findByRole('heading', { name: /Hello/ })
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(await screen.findByRole('heading', { name: /Bonjour/ })).toBeInTheDocument()
    expect(screen.getByText(`2${NARROW_NBSP}161,884`, { normalizer: (text) => text })).toBeInTheDocument()
  })

  it('switches to Arabic and turns the page right to left', async () => {
    mockApi()
    render(<HelloPage />)
    await screen.findByRole('heading', { name: /Hello/ })
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(await screen.findByRole('heading', { name: /مرحباً/ })).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
    expect(document.documentElement).toHaveAttribute('lang', 'ar')
    expect(screen.getByText('2.161,884')).toBeInTheDocument()
  })

  it('says so when the server cannot be reached', async () => {
    mockApi(false)
    render(<HelloPage />)
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('The server cannot be reached.'))
  })
})
