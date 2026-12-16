import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { API_EMPLOYEES, stubEmployees } from '../test/stubEmployees'

const sarra = API_EMPLOYEES.find((e) => e.number === '0031')!

describe('Edit an employee', () => {
  it('fills in Sarra’s family and goes back to her record', async () => {
    const sent: unknown[] = []
    stubEmployees({
      'PUT /api/employees/0031': (body) => {
        sent.push(body)
        return { body: { ...sarra, familySituation: 'SINGLE', children: 0 } }
      },
    })
    renderApp('/hr/employees/0031/edit?step=2', 'karim')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Sarra Mejri')
    expect(screen.getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'step')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(sent).toEqual([
      { fullName: 'Sarra Mejri', hireDate: '2025-06-15', familySituation: 'SINGLE', children: 0 },
    ])
    expect(await screen.findAllByRole('link', { name: 'Edit' })).toHaveLength(3)
  })

  it('keeps the employee number fixed on the Person step', async () => {
    stubEmployees()
    renderApp('/hr/employees/0042/edit?step=1', 'karim')
    expect(await screen.findByLabelText('Employee no.')).toHaveAttribute('readonly')
    expect(screen.getByLabelText('Full name')).toHaveValue('Amira Ben Salah')
  })

  it('sends a new salary and shows a refusal in one line', async () => {
    const sent: unknown[] = []
    stubEmployees({
      'POST /api/employees/0042/salaries': (body) => {
        sent.push(body)
        return { status: 409, body: { code: 'PERIOD_LOCKED' } }
      },
    })
    renderApp('/hr/employees/0042/edit?step=3', 'karim')
    const gross = await screen.findByLabelText(/Monthly gross salary/)
    expect(gross).toHaveValue('3000.000')
    await userEvent.clear(gross)
    await userEvent.type(gross, '3100')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(sent).toEqual([{ monthlyGross: '3100' }])
    expect(await screen.findByRole('alert')).toHaveTextContent('This date falls in an approved month.')
  })

  it('sends a salary from any day', async () => {
    const sent: unknown[] = []
    stubEmployees({
      'POST /api/employees/0017/salaries': (body) => {
        sent.push(body)
        return { body: {} }
      },
    })
    renderApp('/hr/employees/0017/edit?step=3', 'karim')
    const gross = await screen.findByLabelText(/Monthly gross salary/)
    await userEvent.clear(gross)
    await userEvent.type(gross, '3300')
    fireEvent.change(screen.getByLabelText(/Starts on/), { target: { value: '2027-01-16' } })
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(sent).toEqual([{ monthlyGross: '3300', validFrom: '2027-01-16' }])
  })

  it('is for HR only', async () => {
    stubEmployees()
    renderApp('/hr/employees/0031/edit?step=2', 'leila')
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument()
  })
})
