import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubRuns } from '../test/stubRuns'

const door = () => screen.getByTestId('door-top').parentElement as HTMLElement

async function renderDecember() {
  stubRuns()
  renderApp('/payroll/runs/2026-12', 'leila')
  await screen.findByText('Sarra Mejri')
}

describe('Payroll run wizard: step 1, Check', () => {
  it('shows 5 of 6 ready and who blocks the run', async () => {
    await renderDecember()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('December 2026')
    expect(door()).toHaveTextContent('Employees5 of 6ready')
    expect(screen.getByText(/1 employee to fix\./)).toBeInTheDocument()
    expect(screen.getByText(/HR has been told/)).toBeInTheDocument()
    expect(screen.getByText('Family situation missing')).toBeInTheDocument()
    expect(screen.getAllByText('Ready')).toHaveLength(5)
    expect(screen.queryByText('Mehdi Karoui')).not.toBeInTheDocument()
  })

  it('does not let you go on while someone is blocked', async () => {
    await renderDecember()
    const next = screen.getByRole('button', { name: 'Next: calculate' })
    expect(next).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(next)
    expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('aria-current', 'step')
    expect(screen.queryByRole('button', { name: 'Calculate' })).not.toBeInTheDocument()
  })

  it('"Check again" clears the warning and the door says 6 of 6', async () => {
    await renderDecember()
    await userEvent.click(screen.getByRole('button', { name: 'Check again' }))
    await waitFor(() => expect(door()).toHaveTextContent('Employees6 of 6ready'))
    expect(screen.queryByText(/employee to fix/)).not.toBeInTheDocument()
    expect(screen.getAllByText('Ready')).toHaveLength(6)
    expect(screen.getByRole('button', { name: 'Next: calculate' })).not.toHaveAttribute('aria-disabled')
  })
})

describe('Payroll run wizard: the whole flow', () => {
  async function checkAndGoToCalculate() {
    await userEvent.click(screen.getByRole('button', { name: 'Check again' }))
    await waitFor(() => expect(door()).toHaveTextContent('6 of 6'))
    await userEvent.click(screen.getByRole('button', { name: 'Next: calculate' }))
  }

  it('Calculate shows the total net pay, the change and the employer cost', async () => {
    await renderDecember()
    await checkAndGoToCalculate()
    expect(screen.getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'step')
    expect(door()).toHaveTextContent('Not calculatedDraftyet')
    expect(screen.getByText('Calculate pay for 6 employees with rules 2026.1.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next: approve' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Calculate' }))
    await waitFor(() => expect(door()).toHaveTextContent('Total net pay11,419.432TND'))
    const summary = screen
      .getByText('Total net pay', { selector: 'span' })
      .closest('.run__summary') as HTMLElement
    expect(within(summary).getByText('11,419.432')).toBeInTheDocument()
    expect(summary).toHaveTextContent('Compared with November+104.279')
    expect(summary).toHaveTextContent("Sarra Mejri's raise, 1,700.000 to 1,850.000")
    expect(summary).toHaveTextContent('Employer cost18,614.130')
  })

  it('asks the API to calculate, once', async () => {
    const fetchMock = stubRuns()
    renderApp('/payroll/runs/2026-12', 'leila')
    await screen.findByText('Sarra Mejri')
    await checkAndGoToCalculate()
    await userEvent.click(screen.getByRole('button', { name: 'Calculate' }))
    await screen.findByRole('button', { name: 'Next: approve' })
    const posts = fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST')
    expect(posts.map(([path]) => path)).toEqual(['/api/runs/2026-12/calculate'])
  })

  it('says when the API refuses because someone is not ready', async () => {
    stubRuns({ notReady: true })
    renderApp('/payroll/runs/2026-12', 'leila')
    await screen.findByText('Sarra Mejri')
    await checkAndGoToCalculate()
    await userEvent.click(screen.getByRole('button', { name: 'Calculate' }))
    expect(await screen.findByText('Someone is not ready yet. Check again first.')).toBeInTheDocument()
    expect(door()).toHaveTextContent('Not calculatedDraftyet')
  })

  it('goes back from Calculate to Check', async () => {
    await renderDecember()
    await checkAndGoToCalculate()
    await userEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('aria-current', 'step')
  })

  it('Approve locks the run, names who approved, and the door turns admin blue', async () => {
    await renderDecember()
    await checkAndGoToCalculate()
    await userEvent.click(screen.getByRole('button', { name: 'Calculate' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Next: approve' }))
    expect(door()).toHaveTextContent('Total net pay11,419.432ready to approve')
    expect(screen.getByText(/Approving locks the 6 December payslips/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Approve and lock' }))
    await waitFor(() => expect(door()).toHaveTextContent('December 2026Approvedlocked'))
    expect(door().closest('.door')).toHaveClass('door--admin')
    expect(screen.getByText('Approved by Leila Trabelsi, 30 Dec 2026 at 15:20.')).toBeInTheDocument()
    expect(screen.getByText('Amira and 5 others can now read their December payslip.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See history' })).toHaveAttribute(
      'href',
      '/payroll/runs/2026-12/history',
    )
    for (const item of screen.getAllByRole('listitem')) expect(item).not.toHaveAttribute('aria-current')
  })

  it('opens an approved run on its last step, with who approved it and no way back', async () => {
    stubRuns({ approved: true })
    renderApp('/payroll/runs/2026-12', 'leila')
    expect(await screen.findByText('Approved by Leila Trabelsi, 30 Dec 2026 at 15:20.')).toBeInTheDocument()
    expect(door()).toHaveTextContent('December 2026Approvedlocked')
    expect(screen.queryByRole('button', { name: 'Replay' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByText(/^اعتمدها ليلى الطرابلسي،/)).toBeInTheDocument()
  })

  it('asks the API to approve, after calculating', async () => {
    const fetchMock = stubRuns()
    renderApp('/payroll/runs/2026-12', 'leila')
    await screen.findByText('Sarra Mejri')
    await checkAndGoToCalculate()
    await userEvent.click(screen.getByRole('button', { name: 'Calculate' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Next: approve' }))
    await userEvent.click(screen.getByRole('button', { name: 'Approve and lock' }))
    await screen.findByText(/Approved by/)
    const posts = fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST').map(([path]) => path)
    expect(posts).toEqual(['/api/runs/2026-12/calculate', '/api/runs/2026-12/approve'])
  })

  it('works in French and Arabic', async () => {
    await renderDecember()
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByText(/1 employé à corriger\./)).toBeInTheDocument()
    expect(door()).toHaveTextContent('Employés5 sur 6prêts')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByText(/موظف واحد للتصحيح/)).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
  })

  it('shows not found for a month with no run', async () => {
    stubRuns()
    renderApp('/payroll/runs/2026-10', 'leila')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
