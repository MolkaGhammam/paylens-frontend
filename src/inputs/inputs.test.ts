import { validateInput, type PayItem } from './inputs'

const bonus: PayItem = { code: 'BONUS', unit: 'AMOUNT' }
const overtime: PayItem = { code: 'OVERTIME', unit: 'HOURS' }
const absence: PayItem = { code: 'UNPAID_ABSENCE', unit: 'DAYS' }

describe('validateInput', () => {
  it.each([
    [bonus, '500', '500'],
    [bonus, '500,125', '500.125'],
    [overtime, '10.5', '10.5'],
    [absence, '26', '26'],
  ])('accepts %s %s', (item, text, value) => {
    expect(validateInput(item, text)).toEqual({ value, error: null })
  })

  it.each([
    [bonus, '0', 'AMOUNT_FORMAT'],
    [bonus, '-5', 'AMOUNT_FORMAT'],
    [bonus, '1.2345', 'AMOUNT_FORMAT'],
    [overtime, '1.234', 'QUANTITY_FORMAT'],
    [overtime, 'ten', 'QUANTITY_FORMAT'],
    [absence, '26.5', 'ABSENCE_MAX'],
  ])('refuses %s %s', (item, text, error) => {
    expect(validateInput(item, text).error).toBe(error)
  })
})
