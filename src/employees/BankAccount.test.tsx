import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import i18n from '../i18n'
import { renderApp } from '../test/renderApp'
import { API_EMPLOYEES, stubEmployees } from '../test/stubEmployees'

const mehdi = API_EMPLOYEES.find((e) => e.number === '0061')!

function stubMehdi() {
  const sent: unknown[] = []
  let rib: string | null = null
  stubEmployees({
    'GET /api/employees/0061': () => ({ body: { ...mehdi, rib } }),
    'PUT /api/employees/0061/bank-account': (body) => {
      sent.push(body)
      const typed = (body as { rib: string }).rib.replace(/ /g, '')
      if (typed.length !== 20) return { status: 400, body: { code: 'RIB_FORMAT_INVALID' } }
      if (!typed.endsWith('52')) return { status: 400, body: { code: 'RIB_KEY_INVALID' } }
      rib = typed
      return { body: { ...mehdi, rib } }
    },
  })
  return sent
}

describe('Bank account on the HR employee page', () => {
  it('warns that a missing RIB stops the payment and shows the job title', async () => {
    stubMehdi()
    renderApp('/hr/employees/0061', 'karim')
    expect(
      await screen.findByText(
        "Bank account missing. Salaries can't be paid to this person until it's added.",
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Développeur logiciel')).toBeInTheDocument()
    expect(screen.getByText('Salary and payment')).toBeInTheDocument()
    expect(screen.getByLabelText('Bank account (RIB)')).toHaveAttribute('placeholder', '20 digits')
  })

  it("refuses Mehdi's typo by its key, then saves the right RIB in groups", async () => {
    const sent = stubMehdi()
    renderApp('/hr/employees/0061', 'karim')
    const field = await screen.findByLabelText('Bank account (RIB)')
    fireEvent.change(field, { target: { value: '99123000331061027725' } })
    await userEvent.click(screen.getByRole('button', { name: 'Save bank account' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      "The last 2 digits (the key) don't match. Check the number.",
    )
    fireEvent.change(field, { target: { value: '9912300033106102775' } })
    await userEvent.click(screen.getByRole('button', { name: 'Save bank account' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('A RIB has 20 digits.')

    fireEvent.change(field, { target: { value: '99 123 0003310610277 52' } })
    await userEvent.click(screen.getByRole('button', { name: 'Save bank account' }))
    expect(await screen.findByText('99 123 0003310610277 52')).toBeInTheDocument()
    expect(screen.getByText('Saved')).toBeInTheDocument()
    expect(screen.queryByText(/Bank account missing/)).not.toBeInTheDocument()
    expect(sent.at(-1)).toEqual({ rib: '99 123 0003310610277 52' })
  })

  it('shows a saved RIB in groups with a Change button', async () => {
    stubEmployees()
    renderApp('/hr/employees/0042', 'karim')
    expect(await screen.findByText('99 045 0004213370042 60')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Change' }))
    expect(screen.getByLabelText('Bank account (RIB)')).toHaveValue('')
  })

  it('reads in French and in Arabic', async () => {
    stubMehdi()
    renderApp('/hr/employees/0061', 'karim')
    await screen.findByText('Développeur logiciel')
    await act(() => i18n.changeLanguage('fr'))
    expect(screen.getByLabelText('Compte bancaire (RIB)')).toBeInTheDocument()
    await act(() => i18n.changeLanguage('ar'))
    expect(screen.getByText('الأجر والخلاص')).toBeInTheDocument()
  })
})

describe('Job title on the edit form', () => {
  it('sends the job title with the person step', async () => {
    const sent: unknown[] = []
    const amira = API_EMPLOYEES.find((e) => e.number === '0042')!
    stubEmployees({
      'PUT /api/employees/0042': (body) => {
        sent.push(body)
        return { body: amira }
      },
    })
    renderApp('/hr/employees/0042/edit?step=1', 'karim')
    const field = await screen.findByLabelText('Job title')
    expect(field).toHaveValue('Comptable')
    fireEvent.change(field, { target: { value: 'Comptable principale' } })
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(sent).toEqual([
      {
        fullName: 'Amira Ben Salah',
        hireDate: '2024-03-01',
        familySituation: 'SINGLE',
        children: 0,
        jobTitle: 'Comptable principale',
      },
    ])
  })
})
