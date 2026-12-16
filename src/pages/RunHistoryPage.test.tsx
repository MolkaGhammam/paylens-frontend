import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubApi } from '../test/stubApi'
import { stubHistory } from '../test/stubRuns'

describe('Run history screen, November', () => {
  beforeEach(() => {
    stubHistory()
  })

  it('lists every change newest first, with who and when, in Tunis time', async () => {
    renderApp('/payroll/runs/2026-11/history', 'leila')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('November history')
    expect(
      screen.getByText('Every change, who made it and when. Nothing here can be edited.'),
    ).toBeInTheDocument()
    const list = screen.getByRole('list', { name: 'Changes' })
    const items = await within(list).findAllByRole('listitem')
    expect(items).toHaveLength(5)
    expect(items[0]).toHaveTextContent('ApprovedLeila Trabelsi27 Nov, 10:20')
    expect(items[1]).toHaveTextContent('Calculated again, 6 employeesLeila Trabelsi26 Nov, 11:30')
    expect(items[2]).toHaveTextContent(
      'Back to draft: Amira Ben Salah salary 2,800.000 to 3,000.000Karim Haddad26 Nov, 10:45',
    )
    expect(items[3]).toHaveTextContent('Calculated, 6 employeesLeila Trabelsi25 Nov, 16:02')
    expect(items[4]).toHaveTextContent('OpenedLeila Trabelsi24 Nov, 09:10')
  })

  it('has no way to edit anything', () => {
    renderApp('/payroll/runs/2026-11/history', 'leila')
    const language = screen.getByRole('group', { name: 'Language' })
    for (const button of screen.getAllByRole('button')) expect(language).toContainElement(button)
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('links back to the runs', async () => {
    renderApp('/payroll/runs/2026-11/history', 'leila')
    const crumb = screen
      .getAllByRole('link', { name: 'Payroll runs' })
      .find((link) => link.closest('.crumb'))!
    await userEvent.click(crumb)
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Payroll runs')
  })

  it('reads in Arabic with the Tunisian month names', async () => {
    renderApp('/payroll/runs/2026-11/history', 'leila')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('سجل نوفمبر')
    expect(await screen.findByText('27 نوفمبر، 10:20')).toBeInTheDocument()
    expect(screen.getByText('كريم حداد')).toBeInTheDocument()
  })

  it('has a history for the other months', async () => {
    renderApp('/payroll/runs/2026-10/history', 'leila')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('October history')
    const list = screen.getByRole('list', { name: 'Changes' })
    const items = await within(list).findAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[2]).toHaveTextContent('OpenedLeila Trabelsi21 Oct, 09:00')
  })

  it('names the employee when a change other than salary sent the run back to draft', async () => {
    renderApp('/payroll/runs/2026-12/history', 'leila')
    expect(await screen.findByText("Back to draft: Sarra Mejri's details changed")).toBeInTheDocument()
    expect(screen.getByText('Calculated again, 6 employees')).toBeInTheDocument()
  })

  it('names the input that sent the run back to draft', async () => {
    stubApi({
      'GET /api/runs/2027-01/events': {
        body: [
          {
            code: 'INPUTS_CHANGED',
            fullName: 'Karim Haddad',
            fullNameAr: 'كريم حداد',
            at: '2027-01-27T09:00:00Z',
            employees: null,
            change: { employeeName: 'Amira Ben Salah', from: null, to: null, item: 'BONUS' },
          },
        ],
      },
    })
    renderApp('/payroll/runs/2027-01/history', 'leila')
    expect(await screen.findByText('Back to draft: Bonus for Amira Ben Salah changed')).toBeInTheDocument()
  })

  it('is not found for a month with no run', async () => {
    renderApp('/payroll/runs/2025-01/history', 'leila')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
