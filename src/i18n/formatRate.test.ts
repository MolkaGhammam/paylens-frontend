import { fractionToPercent } from './formatRate'

describe('fractionToPercent', () => {
  it.each([
    ['0.096800', '9.68'],
    ['0.165700', '16.57'],
    ['0.005', '0.5'],
    ['0.26', '26'],
    ['1', '100'],
    ['0.000000', '0'],
  ])('%s is %s%%', (fraction, percent) => {
    expect(fractionToPercent(fraction)).toBe(percent)
  })
})
