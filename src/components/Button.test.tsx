import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('is a real button by default', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('is a real link when it goes to a page', () => {
    render(
      <MemoryRouter>
        <Button to="/sign-in">Sign in</Button>
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in')
  })

  it('does nothing when disabled and says so to assistive technology', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Next
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Next' })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })
})
