import { render, screen } from '@testing-library/react'
import { StatusPill } from './StatusPill'

describe('StatusPill', () => {
  it.each(['ready', 'attention', 'neutral', 'strong', 'admin'] as const)('renders the %s tone', (tone) => {
    render(<StatusPill tone={tone}>Label</StatusPill>)
    expect(screen.getByText('Label')).toHaveClass(`pill--${tone}`)
  })
})
