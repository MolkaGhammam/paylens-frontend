import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubApi } from '../test/stubApi'

describe('Add an employee: job title and bank account', () => {
  it('sends the job title from Person and the RIB from Salary', async () => {
    const created: unknown[] = []
    stubApi({
      'POST /api/employees': (body) => {
        created.push(body)
        return { status: 201, body }
      },
    })
    renderApp('/hr/employees/new', 'karim')
    fireEvent.change(screen.getByLabelText('Job title'), { target: { value: 'Assistante RH' } })
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.change(screen.getByLabelText(/Monthly gross salary/), { target: { value: '1900' } })
    const rib = screen.getByLabelText('Bank account (RIB), optional')
    expect(rib).toHaveAttribute('placeholder', '20 digits')
    fireEvent.change(rib, { target: { value: '99 123 0003310610277 52' } })
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Ines Bouzid is added')).toBeInTheDocument()
    expect(created).toEqual([
      expect.objectContaining({ jobTitle: 'Assistante RH', rib: '99 123 0003310610277 52' }),
    ])
  })

  it('shows the server refusal of a wrong RIB and adds nobody', async () => {
    stubApi({ 'POST /api/employees': { status: 400, body: { code: 'RIB_KEY_INVALID' } } })
    renderApp('/hr/employees/new', 'karim')
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.change(screen.getByLabelText(/Monthly gross salary/), { target: { value: '1900' } })
    fireEvent.change(screen.getByLabelText('Bank account (RIB), optional'), {
      target: { value: '99123000331061027725' },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      "The last 2 digits (the key) don't match. Check the number.",
    )
    expect(screen.queryByText(/is added/)).not.toBeInTheDocument()
  })
})
