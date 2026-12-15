import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../test/renderApp'
import { stubApi } from '../test/stubApi'

let created: unknown[] = []
beforeEach(() => {
  created = []
  stubApi({
    'POST /api/employees': (body) => {
      created.push(body)
      return { status: 201, body }
    },
  })
})

async function toSalaryStep() {
  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
}

describe('Add an employee: the three steps', () => {
  it('starts on Person with the 1-2-3 stepper', () => {
    renderApp('/hr/employees/new', 'karim')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Add an employee')
    const steps = screen.getAllByRole('listitem')
    expect(steps).toHaveLength(3)
    expect(steps[0]).toHaveAttribute('aria-current', 'step')
    expect(screen.getByLabelText('Full name')).toHaveValue('Ines Bouzid')
    expect(screen.getByLabelText('Employee no.')).toHaveValue('0062')
    expect(screen.getByLabelText('Start date')).toHaveValue('2027-01-01')
    // Back is kept in the layout but hidden on the first step.
    expect(screen.getByRole('button', { name: 'Back' }).parentElement).toHaveClass('add__nav-hidden')
  })

  it('moves Person, Family, Salary, then confirms', async () => {
    renderApp('/hr/employees/new', 'karim')
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'step')
    expect(screen.getByRole('button', { name: 'Single' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByLabelText(/Monthly gross salary/)).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(/Monthly gross salary/), '3000')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Ines Bouzid is added')).toBeInTheDocument()
    expect(screen.getByText(/First payslip: January 2027/)).toHaveTextContent('about 2,161.884 TND net')
    expect(created).toEqual([
      {
        fullName: 'Ines Bouzid',
        number: '0062',
        hireDate: '2027-01-01',
        familySituation: 'SINGLE',
        children: 0,
        monthlyGross: '3000',
      },
    ])
  })

  it('goes back a step, and "Add another" starts again with an empty name', async () => {
    renderApp('/hr/employees/new', 'karim')
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    await userEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
    await toSalaryStep()
    await userEvent.type(screen.getByLabelText(/Monthly gross salary/), '2700.500')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Add another' }))
    expect(screen.getByLabelText('Full name')).toHaveValue('')
  })
})

describe('Add an employee: family and live estimate', () => {
  it('counts children from 0 to 10 and never below 0', async () => {
    renderApp('/hr/employees/new', 'karim')
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    const more = screen.getByRole('button', { name: 'One more child' })
    const less = screen.getByRole('button', { name: 'One less child' })
    await userEvent.click(less)
    expect(screen.getByText('0', { selector: '.add__count' })).toBeInTheDocument()
    await userEvent.click(more)
    await userEvent.click(more)
    expect(screen.getByText('2', { selector: '.add__count' })).toBeInTheDocument()
    for (let i = 0; i < 12; i++) await userEvent.click(more)
    expect(screen.getByText('10', { selector: '.add__count' })).toBeInTheDocument()
  })

  it('updates the estimated net pay as the salary is typed, and with the family choice', async () => {
    renderApp('/hr/employees/new', 'karim')
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    await userEvent.click(screen.getByRole('button', { name: 'Head of household' }))
    const more = screen.getByRole('button', { name: 'One more child' })
    await userEvent.click(more)
    await userEvent.click(more)
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('—')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(/Monthly gross salary/), '3000')
    expect(screen.getByText('2,175.843')).toBeInTheDocument()
  })

  it('shows the estimate in French format', async () => {
    renderApp('/hr/employees/new', 'karim')
    await toSalaryStep()
    await userEvent.type(screen.getByLabelText(/Monthly gross salary/), '3000')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByText('2 161,884', { normalizer: (text) => text })).toBeInTheDocument()
  })
})

describe('Add an employee: validation in the user language', () => {
  it('asks for a name', async () => {
    renderApp('/hr/employees/new', 'karim')
    await userEvent.clear(screen.getByLabelText('Full name'))
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter the full name.')
    expect(screen.getByLabelText('Full name')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('aria-current', 'step')
  })

  it('asks for a salary when saving empty', async () => {
    renderApp('/hr/employees/new', 'karim')
    await toSalaryStep()
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter the monthly gross salary.')
    expect(screen.queryByText(/is added/)).not.toBeInTheDocument()
  })

  it('refuses letters and more than 3 decimals while typing', async () => {
    renderApp('/hr/employees/new', 'karim')
    await toSalaryStep()
    const input = screen.getByLabelText(/Monthly gross salary/)
    await userEvent.type(input, 'abc')
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Use numbers only, with up to 3 decimals, like 2700.500.',
    )
    await userEvent.clear(input)
    await userEvent.type(input, '2700.5555')
    expect(screen.getByRole('alert')).toHaveTextContent('Use numbers only')
  })

  it('refuses a salary of zero', async () => {
    renderApp('/hr/employees/new', 'karim')
    await toSalaryStep()
    await userEvent.type(screen.getByLabelText(/Monthly gross salary/), '0')
    expect(screen.getByRole('alert')).toHaveTextContent('Salary must be more than 0.')
  })

  it('says it in French', async () => {
    renderApp('/hr/employees/new', 'karim')
    await toSalaryStep()
    await userEvent.type(screen.getByLabelText(/Monthly gross salary/), '0')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Le salaire doit être supérieur à 0.')
  })

  it('says it in Arabic, right to left', async () => {
    renderApp('/hr/employees/new', 'karim')
    await toSalaryStep()
    await userEvent.type(screen.getByLabelText(/Monthly gross salary/), '0')
    await userEvent.click(screen.getByRole('button', { name: 'العربية' }))
    expect(screen.getByRole('alert')).toHaveTextContent('يجب أن يكون الأجر أكبر من 0.')
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
  })
})

describe('Add an employee: refusals from the server', () => {
  it('says the employee number is taken, in the user language', async () => {
    stubApi({ 'POST /api/employees': { status: 409, body: { code: 'EMPLOYEE_NUMBER_TAKEN' } } })
    renderApp('/hr/employees/new', 'karim')
    await toSalaryStep()
    await userEvent.type(screen.getByLabelText(/Monthly gross salary/), '3000')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('This employee number is already used.')
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Ce matricule est déjà utilisé.')
    expect(screen.queryByText(/is added/)).not.toBeInTheDocument()
  })
})
