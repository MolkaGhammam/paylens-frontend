import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubJanuaryPayment } from '../test/stubPayment'

const slow = { timeout: 3000 }

const door = () => screen.getByTestId('door-top').parentElement as HTMLElement

beforeEach(() => {
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }))
})

describe('Paying an approved run', () => {
  it('shows the transfers, the total and the company account before the file', async () => {
    stubJanuaryPayment()
    renderApp('/payroll/runs/2027-01', 'leila')
    expect(await screen.findByText('Pay January', {}, slow)).toBeInTheDocument()
    expect(door()).toHaveTextContent('Total net pay12,760.198approved · not paid yet')
    expect(door().closest('.door')).not.toHaveClass('door--admin')
    expect(screen.getByText('7 transfers')).toBeInTheDocument()
    expect(screen.getByText('Medina Co. SARL · 99 123 0007100420260 49')).toBeInTheDocument()
    expect(screen.getByText('Approved by Leila Trabelsi, 28 Jan 2027 at 10:20.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next: payment date' })).not.toBeInTheDocument()
  })

  it('names the employee without a bank account and hides the download', async () => {
    stubJanuaryPayment({ missing: true })
    renderApp('/payroll/runs/2027-01', 'leila')
    expect(
      await screen.findByText("Mehdi Karoui: bank account missing. HR can add it on the employee's page."),
    ).toBeInTheDocument()
    expect(screen.getByText('6 of 7 bank accounts ready')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Download bank file' })).not.toBeInTheDocument()
  })

  it('downloads the file, refuses a future date, then marks January paid', async () => {
    const fetchMock = stubJanuaryPayment()
    renderApp('/payroll/runs/2027-01', 'leila')
    await userEvent.click(await screen.findByRole('button', { name: 'Download bank file' }, slow))
    expect(
      await screen.findByText('paylens-2027-01-transfers.csv · downloaded 31 Jan at 09:40'),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next: payment date' }))

    const date = screen.getByLabelText('The bank paid the salaries on')
    fireEvent.change(date, { target: { value: '2027-02-06' } })
    await userEvent.click(screen.getByRole('button', { name: 'Mark as paid' }))
    expect(screen.getByRole('alert')).toHaveTextContent("The payment date can't be in the future.")

    fireEvent.change(date, { target: { value: '2027-01-31' } })
    await userEvent.click(screen.getByRole('button', { name: 'Mark as paid' }))
    expect(await screen.findByText('Paid on 31 January 2027.')).toBeInTheDocument()
    expect(screen.getByText('7 employees see "Paid 31 January" on their payslip.')).toBeInTheDocument()
    await waitFor(() => expect(door()).toHaveTextContent('January 2027Paid31 January 2027'))
    expect(door().closest('.door')).toHaveClass('door--admin')
    expect(screen.getByText('Found a mistake in January?')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open a correction' })).toHaveAttribute(
      'href',
      '/payroll/runs/2027-01/corrections/new',
    )
    const posted = fetchMock.mock.calls.find(
      ([path, init]) => path === '/api/runs/2027-01/payment' && init?.method === 'POST',
    )
    expect(JSON.parse(String(posted?.[1]?.body))).toEqual({ paidOn: '2027-01-31' })
  })

  it('refuses a date before the approval', async () => {
    stubJanuaryPayment()
    renderApp('/payroll/runs/2027-01', 'leila')
    await userEvent.click(await screen.findByRole('button', { name: 'Download bank file' }, slow))
    await userEvent.click(await screen.findByRole('button', { name: 'Next: payment date' }))
    fireEvent.change(screen.getByLabelText('The bank paid the salaries on'), {
      target: { value: '2027-01-27' },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Mark as paid' }))
    expect(screen.getByRole('alert')).toHaveTextContent(
      "The payment date can't be before the approval, 28 January.",
    )
  })

  it('reads in French and Arabic', async () => {
    stubJanuaryPayment()
    renderApp('/payroll/runs/2027-01', 'leila')
    await screen.findByText('Pay January', {}, slow)
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByText('Payer janvier')).toBeInTheDocument()
    expect(screen.getByText('1 Fichier bancaire')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    const card = screen.getByText('دفع جانفي').closest('.card') as HTMLElement
    expect(within(card).getByText('12.760,198', { exact: false })).toBeInTheDocument()
  })
})
