import { render, screen } from '@testing-library/react'
import { Door } from './Door'
import { doorStuds } from './doorStuds'

describe('Door studs match the prototype measurements', () => {
  it('Welcome door 340 x 460 has 33 studs, the first at (24, 180)', () => {
    const studs = doorStuds(340, 460)
    expect(studs).toHaveLength(33)
    expect(studs[0].x).toBeCloseTo(24, 1)
    expect(studs[0].y).toBeCloseTo(180, 1)
    expect(studs[8].x).toBeCloseTo(170, 1)
    expect(studs[8].y).toBeCloseTo(34, 1)
  })

  it('Sign in door 340 x 480 has 35 studs', () => {
    expect(doorStuds(340, 480)).toHaveLength(35)
  })

  it('Payslip door 320 x 440 has 33 studs, the first at (24, 170)', () => {
    const studs = doorStuds(320, 440)
    expect(studs).toHaveLength(33)
    expect(studs[0].y).toBeCloseTo(170, 1)
  })

  it('Run door 300 x 420 has 33 studs, the first at (24, 160)', () => {
    const studs = doorStuds(300, 420)
    expect(studs).toHaveLength(33)
    expect(studs[0].y).toBeCloseTo(160, 1)
  })

  it('phone door 350 x 300 uses the compact pattern: 23 studs, the first at (22, 185)', () => {
    const studs = doorStuds(350, 300, true)
    expect(studs).toHaveLength(23)
    expect(studs[0].x).toBeCloseTo(22, 1)
    expect(studs[0].y).toBeCloseTo(185, 1)
  })
})

describe('Door', () => {
  it('draws decorative studs and shows its text', () => {
    render(
      <Door width={320} height={440} textTop={150}>
        <div>2,161.884</div>
      </Door>,
    )
    expect(screen.getByTestId('door-studs')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByTestId('door-studs').querySelectorAll('circle')).toHaveLength(33)
    expect(screen.getByText('2,161.884')).toBeInTheDocument()
  })
})
