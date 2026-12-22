import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubCorrectedJanuary, stubPayslips } from '../test/stubPayslips'

describe('Employee home screen', () => {
  beforeEach(() => {
    stubPayslips()
  })

  it('greets Amira and says what changed since October', async () => {
    renderApp('/me', 'amira')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hello, Amira')
    expect(await screen.findByText(/Your latest payslip is November/)).toHaveTextContent(
      'You received 124.256 more than in October.',
    )
  })

  it('lists her months with net pay, December not ready', async () => {
    renderApp('/me', 'amira')
    const december = (await screen.findByText('December 2026')).closest('.row')!
    expect(within(december as HTMLElement).getByText('Not ready yet')).toBeInTheDocument()
    expect(december.tagName).toBe('DIV')
    const november = screen.getByRole('link', { name: /November 2026/ })
    expect(november).toHaveTextContent('+124.256 vs October')
    expect(november).toHaveTextContent('2,161.884')
    expect(screen.getByRole('link', { name: /October 2026/ })).toHaveTextContent('2,037.628')
    expect(screen.queryByText('September 2026')).not.toBeInTheDocument()
  })

  it('opens the payslip from a row', async () => {
    renderApp('/me', 'amira')
    await userEvent.click(await screen.findByRole('link', { name: /November 2026/ }))
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('November 2026')
  })

  it('is closed to other roles and to people who are not signed in', () => {
    renderApp('/me')
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('sends HR back to their own home', () => {
    renderApp('/me', 'karim')
    expect(screen.queryByText(/Hello, Karim/)).not.toBeInTheDocument()
  })

  it('reads in French and Arabic', async () => {
    renderApp('/me', 'amira')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Bonjour, Amira')
    expect(await screen.findByText('Pas encore prêt')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('مرحباً، أميرة')
    expect(screen.getByText('غير جاهز بعد')).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
  })
})

describe('Employee home screen, January corrected', () => {
  it('shows the latest net pay and when the month was corrected', async () => {
    stubCorrectedJanuary()
    renderApp('/me', 'amira')
    const january = await screen.findByRole('link', { name: /January 2027/ })
    expect(january).toHaveTextContent('2,566.447')
    expect(january).toHaveTextContent('corrected 4 Feb')
  })
})
