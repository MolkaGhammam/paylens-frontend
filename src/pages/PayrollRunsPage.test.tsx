import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubApi } from '../test/stubApi'
import { RUN_ROWS, stubRuns } from '../test/stubRuns'

beforeEach(() => stubRuns())

describe('Payroll runs screen', () => {
  it('lists December as a draft with one employee to fix, then the approved months', async () => {
    renderApp('/payroll/runs', 'leila')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Payroll runs')
    const december = await screen.findByRole('link', { name: /December 2026/ })
    expect(december).toHaveTextContent('Draft · 1 employee to fix')
    expect(december).toHaveTextContent('—')
    const november = screen.getByRole('link', { name: /November 2026/ })
    expect(november).toHaveTextContent('Approved 27 Nov')
    expect(november).toHaveTextContent('11,315.153')
    expect(screen.getByRole('link', { name: /October 2026/ })).toHaveTextContent('11,190.897')
    expect(screen.getByText(/A month opens once the one before is approved/)).toBeInTheDocument()
  })

  it('continues December', async () => {
    renderApp('/payroll/runs', 'leila')
    await userEvent.click(await screen.findByRole('link', { name: 'Continue December' }))
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('December 2026')
  })

  it('opens the history of an approved month', async () => {
    renderApp('/payroll/runs', 'leila')
    await userEvent.click(await screen.findByRole('link', { name: /November 2026/ }))
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('November history')
  })

  it('is for the payroll administrator only', () => {
    renderApp('/payroll/runs', 'karim')
    expect(screen.queryByText('Continue December')).not.toBeInTheDocument()
  })

  it('reads in French with the right plural, and in Arabic', async () => {
    renderApp('/payroll/runs', 'leila')
    await screen.findByRole('link', { name: /December 2026/ })
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByRole('link', { name: /Décembre 2026/ })).toHaveTextContent(
      'Brouillon · 1 employé à corriger',
    )
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByRole('link', { name: /ديسمبر 2026/ })).toHaveTextContent('مسودة · موظف واحد للتصحيح')
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
  })

  it('shows a plain Draft when nobody blocks the run', async () => {
    stubApi({ 'GET /api/runs': { body: [{ ...RUN_ROWS[0], toFix: 0 }] } })
    renderApp('/payroll/runs', 'leila')
    const december = await screen.findByRole('link', { name: /December 2026/ })
    expect(december).toHaveTextContent('Draft—')
  })

  it('shows a calculated run with its total net pay', async () => {
    stubApi({
      'GET /api/runs': {
        body: [{ ...RUN_ROWS[0], status: 'CALCULATED', toFix: 0, totalNet: '11419.432' }],
      },
    })
    renderApp('/payroll/runs', 'leila')
    const december = await screen.findByRole('link', { name: /December 2026/ })
    expect(december).toHaveTextContent('Calculated11,419.432')
  })

  it('opens the next month once every run is approved', async () => {
    const approved = RUN_ROWS.map((row) => ({
      ...row,
      status: 'APPROVED' as const,
      approvedAt: '2026-12-30T14:20:00Z',
    }))
    const fetchMock = stubApi({
      'GET /api/runs': { body: approved },
      'POST /api/runs': { status: 201, body: {} },
      'GET /api/runs/2027-01': { status: 404, body: { code: 'RUN_NOT_FOUND' } },
    })
    renderApp('/payroll/runs', 'leila')
    await userEvent.click(await screen.findByRole('button', { name: 'Open January 2027' }))
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')!
    expect(JSON.parse(String(post[1]!.body))).toEqual({ period: '2027-01' })
  })
})

describe('Payroll runs screen, January paid with corrections', () => {
  const january = (corrections: unknown[]) => [
    {
      period: '2027-01',
      status: 'PAID',
      approvedAt: '2027-01-28T09:20:00Z',
      paidOn: '2027-01-31',
      totalNet: '12760.198',
      toFix: 0,
      corrections,
    },
  ]

  it('shows each correction under its month with its items, state and difference', async () => {
    stubApi({
      'GET /api/runs': {
        body: january([
          {
            number: 1,
            status: 'PAID',
            items: ['BONUS', 'OVERTIME'],
            difference: '209.498',
            paidOn: '2027-02-05',
            approvedAt: '2027-02-04T10:20:00Z',
          },
          { number: 2, status: 'DRAFT', items: [], difference: null, paidOn: null, approvedAt: null },
        ]),
      },
    })
    renderApp('/payroll/runs', 'leila')
    const month = await screen.findByRole('link', { name: /January 2027/ })
    expect(month).toHaveTextContent('Paid 31 Jan')
    expect(month).toHaveTextContent('12,760.198')
    const first = screen.getByRole('link', { name: /Correction 1/ })
    expect(first).toHaveTextContent('Correction 1 · bonus, overtime')
    expect(first).toHaveTextContent('Paid 5 Feb')
    expect(first).toHaveTextContent('+209.498')
    expect(first).toHaveAttribute('href', '/payroll/runs/2027-01/corrections/1')
    expect(screen.getByRole('link', { name: /Correction 2/ })).toHaveTextContent('Draft')
  })

  it('shows a negative difference with its minus', async () => {
    stubApi({
      'GET /api/runs': {
        body: january([
          {
            number: 1,
            status: 'CALCULATED',
            items: ['UNPAID_ABSENCE'],
            difference: '-49.227',
            paidOn: null,
            approvedAt: null,
          },
        ]),
      },
    })
    renderApp('/payroll/runs', 'leila')
    expect(await screen.findByRole('link', { name: /Correction 1/ })).toHaveTextContent('−49.227')
  })
})
