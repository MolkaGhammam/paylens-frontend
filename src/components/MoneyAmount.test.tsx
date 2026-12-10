import { render, screen } from '@testing-library/react'
import i18n from '../i18n'
import { MoneyAmount } from './MoneyAmount'

describe('MoneyAmount', () => {
  it('shows 3 decimals in English', () => {
    render(<MoneyAmount amount="2161.884" />)
    expect(screen.getByText('2,161.884')).toBeInTheDocument()
  })

  it('shows a minus sign for deductions', () => {
    render(<MoneyAmount amount="290.400" sign="deduction" />)
    expect(screen.getByText('−290.400')).toBeInTheDocument()
  })

  it('shows a plus sign for a rise and a minus sign for a fall', () => {
    render(
      <>
        <MoneyAmount amount="124.256" sign="difference" />
        <MoneyAmount amount="-5" sign="difference" />
      </>,
    )
    expect(screen.getByText('+124.256')).toBeInTheDocument()
    expect(screen.getByText('−5.000')).toBeInTheDocument()
  })

  it('follows the language, and Arabic numbers read left to right', async () => {
    await i18n.changeLanguage('ar')
    render(<MoneyAmount amount="2161.884" />)
    const amount = screen.getByText('2.161,884')
    expect(amount).toHaveClass('money')
  })

  it('can add the currency', () => {
    render(<MoneyAmount amount="3000" withCurrency />)
    expect(screen.getByText(/3,000.000/).parentElement).toHaveTextContent('3,000.000 TND')
  })
})
