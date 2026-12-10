import { render, screen } from '@testing-library/react'
import { Steps } from './Steps'

const steps = [
  { key: 'check', label: 'Check' },
  { key: 'calculate', label: 'Calculate' },
  { key: 'approve', label: 'Approve' },
]

describe('Steps', () => {
  it('numbers the steps 1, 2, 3 and marks the current one', () => {
    render(<Steps steps={steps} current={2} />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent('1Check')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[0]).not.toHaveAttribute('aria-current')
    expect(items[0]).toHaveClass('steps__item--done')
    expect(items[2]).toHaveClass('steps__item--todo')
  })
})
