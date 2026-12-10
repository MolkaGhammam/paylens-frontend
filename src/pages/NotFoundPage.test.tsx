import { screen } from '@testing-library/react'
import { renderApp } from '../test/renderApp'

describe('Not found screen', () => {
  it('says the page is missing and offers the way back', () => {
    renderApp('/nothing-here')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the start' })).toHaveAttribute('href', '/')
  })
})
