import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubApi } from '../test/stubApi'
import { stubCorrectionInputs, stubInputs } from '../test/stubInputs'

const row = (name: string) => screen.getByText(name).closest('.inputs__person') as HTMLElement
const heading = () => screen.getByRole('heading', { level: 1 })

async function renderJanuary() {
  const fetchMock = stubInputs()
  renderApp('/hr/inputs/2027-01', 'karim')
  await screen.findByText('Hichem Jaziri')
  return fetchMock
}

describe('Monthly inputs screen', () => {
  it('lists every employee of January with their inputs', async () => {
    await renderJanuary()
    expect(heading()).toHaveTextContent('5 inputs')
    expect(row('Hichem Jaziri')).toHaveTextContent('Expense reimbursement120.000')
    expect(row('Youssef Gharbi')).toHaveTextContent('Overtime10 h')
    expect(row('Sarra Mejri')).toHaveTextContent('Unpaid absence2 days')
    expect(row('Walid Chaabane')).toHaveTextContent('Leaves 15 Jan')
    expect(row('Mehdi Karoui')).toHaveTextContent('Joined 1 Jan')
    expect(row('Nour Ayari')).toHaveTextContent('—')
  })

  it('opens the first month not approved yet', async () => {
    stubInputs()
    renderApp('/hr/inputs', 'karim')
    expect(await screen.findByText('Hichem Jaziri')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'January 2027' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('adds an input in two steps and saves it through the API', async () => {
    const fetchMock = await renderJanuary()
    await userEvent.click(screen.getByRole('button', { name: 'Add Nour Ayari' }))
    await userEvent.click(within(row('Nour Ayari')).getByRole('button', { name: 'Bonus' }))
    await userEvent.type(screen.getByLabelText('Bonus'), '150')
    expect(within(row('Nour Ayari')).getByText('TND')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(heading()).toHaveTextContent('6 inputs'))
    expect(row('Nour Ayari')).toHaveTextContent('Bonus150.000')
    const put = fetchMock.mock.calls.find(([, init]) => init?.method === 'PUT')!
    expect(put[0]).toBe('/api/periods/2027-01/inputs/0055/BONUS')
    expect(JSON.parse(String(put[1]!.body))).toEqual({ value: '150' })
  })

  it('refuses a value with too many decimals, in one short line', async () => {
    await renderJanuary()
    await userEvent.click(screen.getByRole('button', { name: 'Edit Youssef Gharbi Overtime' }))
    const field = screen.getByLabelText('Overtime')
    await userEvent.clear(field)
    await userEvent.type(field, '10.125')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a number above 0, with at most 2 decimals.')
  })

  it('removes an input', async () => {
    await renderJanuary()
    await userEvent.click(screen.getByRole('button', { name: 'Edit Amira Ben Salah Bonus' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() => expect(heading()).toHaveTextContent('4 inputs'))
    expect(row('Amira Ben Salah')).not.toHaveTextContent('Bonus')
  })

  it('says why the API refused a change', async () => {
    await renderJanuary()
    stubApi({
      'PUT /api/periods/2027-01/inputs/0055/BONUS': { status: 409, body: { code: 'INPUT_PERIOD_LOCKED' } },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Add Nour Ayari' }))
    await userEvent.click(within(row('Nour Ayari')).getByRole('button', { name: 'Bonus' }))
    await userEvent.type(screen.getByLabelText('Bonus'), '150')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('This month is approved')
  })

  it('is read-only for an approved month', async () => {
    await renderJanuary()
    await userEvent.click(screen.getByRole('button', { name: 'December 2026' }))
    expect(await screen.findByText('December 2026 is approved and locked.')).toBeInTheDocument()
    expect(heading()).toHaveTextContent('0 inputs')
    expect(screen.queryByRole('button', { name: /^(Add|Edit)/ })).not.toBeInTheDocument()
  })

  it('reads in French and in Arabic, right to left', async () => {
    await renderJanuary()
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(heading()).toHaveTextContent('5 éléments')
    expect(row('Sarra Mejri')).toHaveTextContent('Absence non payée2 jours')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
    expect(row('Amira Ben Salah')).toHaveTextContent('منحة500,000')
  })

  it('is for HR only', () => {
    stubInputs()
    renderApp('/hr/inputs/2027-01', 'leila')
    expect(screen.queryByText('Hichem Jaziri')).not.toBeInTheDocument()
  })
})

describe('Monthly inputs screen, correction 1 open', () => {
  it('names the correction and lets HR change only the people in it', async () => {
    stubCorrectionInputs()
    renderApp('/hr/inputs/2027-01', 'karim')
    await screen.findByText('Amira Ben Salah')
    expect(screen.getByText('Monthly inputs · January 2027')).toBeInTheDocument()
    expect(heading()).toHaveTextContent('Correction 1')
    expect(screen.getByText(/January 2027 is approved\. Correction 1 is open/)).toBeInTheDocument()
    expect(screen.getByText(/Reason: Bonus and overtime typed wrong/)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Edit /i })).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Add Sarra Mejri' })).not.toBeInTheDocument()
    expect(row('Sarra Mejri')).toHaveTextContent('Unpaid absence2 days')
  })

  it('saves a new value and shows what it was', async () => {
    const fetchMock = stubCorrectionInputs()
    renderApp('/hr/inputs/2027-01', 'karim')
    await screen.findByText('Amira Ben Salah')
    await userEvent.click(screen.getByRole('button', { name: 'Edit Amira Ben Salah Bonus' }))
    const field = screen.getByLabelText('Bonus')
    await userEvent.clear(field)
    await userEvent.type(field, '700')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(row('Amira Ben Salah')).toHaveTextContent('Bonuswas 500.000700.000'))
    const put = fetchMock.mock.calls.find(([, init]) => init?.method === 'PUT')!
    expect(put[0]).toBe('/api/runs/2027-01/corrections/1/inputs/0042/BONUS')
    expect(JSON.parse(String(put[1]?.body))).toEqual({ value: '700' })
  })

  it('checks the value before sending it', async () => {
    const fetchMock = stubCorrectionInputs()
    renderApp('/hr/inputs/2027-01', 'karim')
    await screen.findByText('Youssef Gharbi')
    await userEvent.click(screen.getByRole('button', { name: 'Edit Youssef Gharbi Overtime' }))
    const field = screen.getByLabelText('Overtime')
    await userEvent.clear(field)
    await userEvent.type(field, 'abc')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'PUT')).toBe(false)
  })
})
