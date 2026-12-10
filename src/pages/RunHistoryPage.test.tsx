import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'

describe('Run history screen, November', () => {
  it('lists every change newest first, with who and when', () => {
    renderApp('/payroll/runs/2026-11/history', 'leila')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('November history')
    expect(
      screen.getByText('Every change, who made it and when. Nothing here can be edited.'),
    ).toBeInTheDocument()
    const items = within(screen.getByRole('list', { name: 'Changes' })).getAllByRole('listitem')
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
    expect(screen.getByText('27 نوفمبر، 10:20')).toBeInTheDocument()
  })

  it('has a history for the other months and not found for unknown ones', () => {
    renderApp('/payroll/runs/2026-10/history', 'leila')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('October history')
  })

  it('is not found for a month with no run', () => {
    renderApp('/payroll/runs/2025-01/history', 'leila')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
