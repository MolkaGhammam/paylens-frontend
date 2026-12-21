import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import i18n from '../i18n'
import { renderApp } from '../test/renderApp'
import { stubCorrection } from '../test/stubCorrections'

const door = () => screen.getByTestId('door-top').parentElement as HTMLElement

describe('Opening a correction', () => {
  it('asks for a reason, then at least one employee, before opening', async () => {
    stubCorrection('NONE')
    renderApp('/payroll/runs/2027-01/corrections/new', 'leila')
    await screen.findByText('Amira Ben Salah')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Correction 1')
    expect(door()).toHaveTextContent('January 2027Correctionnot opened yet')
    await userEvent.click(screen.getByRole('button', { name: 'Open correction' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Write what was wrong, in one line.')
    fireEvent.change(screen.getByLabelText('Reason (for payroll and HR only)'), {
      target: { value: 'Bonus typed wrong' },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Open correction' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Choose at least one employee.')
  })

  it('opens it with the reason and the chosen employees', async () => {
    const fetch = stubCorrection('NONE')
    renderApp('/payroll/runs/2027-01/corrections/new', 'leila')
    fireEvent.change(await screen.findByLabelText('Reason (for payroll and HR only)'), {
      target: { value: 'Bonus typed wrong' },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Amira Ben Salah' }))
    await userEvent.click(screen.getByRole('button', { name: 'Youssef Gharbi' }))
    expect(screen.getByRole('button', { name: 'Amira Ben Salah' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Open correction' }))
    await screen.findByText(/Correction 1 is open/, undefined, { timeout: 3000 })
    const post = fetch.mock.calls.find(([, init]) => init?.method === 'POST')!
    expect(JSON.parse(String(post[1]!.body))).toEqual({
      reason: 'Bonus typed wrong',
      employeeIds: ['0042', '0017'],
    })
  })

  it('refuses a month that is not approved', async () => {
    stubCorrection('NONE')
    const { stubApi } = await import('../test/stubApi')
    const { januaryRun } = await import('../test/stubRuns')
    stubApi({ 'GET /api/runs/2027-01': { body: januaryRun(true) } })
    renderApp('/payroll/runs/2027-01/corrections/new', 'leila')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Only an approved month can be paid or corrected.',
    )
    expect(screen.queryByRole('button', { name: 'Open correction' })).not.toBeInTheDocument()
  })
})

describe('Following a correction', () => {
  it('waits for HR, names the people and counts the changes', async () => {
    stubCorrection('DRAFT')
    renderApp('/payroll/runs/2027-01/corrections/1', 'leila')
    expect(
      await screen.findByText(
        'Correction 1 is open. HR can now change the January inputs of Amira Ben Salah and Youssef Gharbi.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('2 of 2')).toBeInTheDocument()
    expect(door()).toHaveTextContent('January 20272 to fixwaiting for HR')
    expect(screen.getByText('The approved January payslips stay as they are.')).toBeInTheDocument()
  })

  it('calculates the difference with the reason for each person, then approves', async () => {
    stubCorrection('DRAFT')
    renderApp('/payroll/runs/2027-01/corrections/1', 'leila')
    await userEvent.click(await screen.findByRole('button', { name: 'Next: calculate' }))
    expect(door()).toHaveTextContent('Not calculatedDraftrules 2027.1')
    expect(
      screen.getByText('Calculate January again for 2 employees, with rules 2027.1.'),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Calculate' }))

    expect(await screen.findByText('Amira Ben Salah: bonus 500.000 → 700.000')).toBeInTheDocument()
    expect(screen.getByText('Youssef Gharbi: overtime 10 h → 16 h')).toBeInTheDocument()
    expect(screen.getByText('To pay on top of January, TND')).toBeInTheDocument()
    expect(screen.getByText('+119.221')).toBeInTheDocument()
    expect(screen.getByText('+411.434')).toBeInTheDocument()
    expect(door()).toHaveTextContent('Difference+209.498TND to pay')

    await userEvent.click(screen.getByRole('button', { name: 'Next: approve' }))
    expect(screen.getByText(/Amira and Youssef see their corrected January payslip/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Approve and lock' }))
    expect(await screen.findByText('Approved by Leila Trabelsi, 4 Feb 2027 at 11:20.')).toBeInTheDocument()
    expect(door()).toHaveTextContent('Correction 1Approvednot paid yet')
  })

  it('shows the refusal when the corrected inputs give the same pay', async () => {
    stubCorrection('DRAFT', { noChange: true })
    renderApp('/payroll/runs/2027-01/corrections/1', 'leila')
    await userEvent.click(await screen.findByRole('button', { name: 'Next: calculate' }))
    await userEvent.click(screen.getByRole('button', { name: 'Calculate' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Nothing changed: the corrected inputs give the same pay. Ask HR to check them.',
    )
    expect(screen.queryByRole('button', { name: 'Next: approve' })).not.toBeInTheDocument()
  })

  it('downloads the bank file, checks the date and marks the correction paid', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }))
    const fetch = stubCorrection('APPROVED')
    renderApp('/payroll/runs/2027-01/corrections/1', 'leila')
    expect(await screen.findByText('2 transfers')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mark as paid' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Download bank file' }))

    const date = await screen.findByLabelText('Paid on')
    fireEvent.change(date, { target: { value: '2027-02-01' } })
    await userEvent.click(screen.getByRole('button', { name: 'Mark as paid' }))
    expect(screen.getByRole('alert')).toHaveTextContent(
      "The payment date can't be before the approval, 4 February.",
    )
    fireEvent.change(date, { target: { value: '2027-02-05' } })
    await userEvent.click(screen.getByRole('button', { name: 'Mark as paid' }))

    expect(await screen.findByText('Paid on 5 February 2027.')).toBeInTheDocument()
    expect(screen.getByText(/January total net pay is now/)).toHaveTextContent('12,969.696')
    await waitFor(() => expect(door()).toHaveTextContent('Correction 1Paid5 February 2027'))
    const post = fetch.mock.calls.find(
      ([path, init]) => init?.method === 'POST' && path.endsWith('/payment'),
    )!
    expect(JSON.parse(String(post[1]!.body))).toEqual({ paidOn: '2027-02-05' })
  })

  it('reads in French and in Arabic', async () => {
    stubCorrection('CALCULATED')
    renderApp('/payroll/runs/2027-01/corrections/1', 'leila')
    await screen.findAllByText('+209.498')
    await act(() => i18n.changeLanguage('fr'))
    expect(screen.getByText('À verser en plus de janvier, TND')).toBeInTheDocument()
    expect(screen.getByText(/^Amira Ben Salah: prime 500,000 → 700,000$/)).toBeInTheDocument()
    await act(() => i18n.changeLanguage('ar'))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('التصحيح 1')
    expect(screen.getAllByText('+209,498')).toHaveLength(2)
  })

  it('gives the same not found for a correction that does not exist', async () => {
    stubCorrection('NONE')
    renderApp('/payroll/runs/2027-01/corrections/1', 'leila')
    expect(await screen.findByText(/not found/i)).toBeInTheDocument()
  })
})
