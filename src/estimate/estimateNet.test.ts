import { estimateNet, validateGross } from './estimateNet'

describe('estimateNet matches the worked examples in the product plan', () => {
  it('single, no children, gross 3,000.000 gives net 2,161.884', () => {
    expect(estimateNet({ gross: '3000', headOfHousehold: false, children: 0 })).toBe('2161.884')
  })

  it('head of household with 2 children, gross 3,000.000 gives net 2,175.843', () => {
    expect(estimateNet({ gross: '3000', headOfHousehold: true, children: 2 })).toBe('2175.843')
  })

  it('single, gross 450.000 pays no income tax and no CSS: net 406.440', () => {
    expect(estimateNet({ gross: '450', headOfHousehold: false, children: 0 })).toBe('406.440')
  })

  it('gross 2,800.000 gives the October net of 2,037.628', () => {
    expect(estimateNet({ gross: '2800', headOfHousehold: false, children: 0 })).toBe('2037.628')
  })

  it('only the first four children count for tax', () => {
    const four = estimateNet({ gross: '3000', headOfHousehold: false, children: 4 })
    const ten = estimateNet({ gross: '3000', headOfHousehold: false, children: 10 })
    expect(ten).toBe(four)
  })

  it('always returns exactly 3 decimals', () => {
    expect(estimateNet({ gross: '2700.5', headOfHousehold: false, children: 0 })).toMatch(/^\d+\.\d{3}$/)
  })
})

describe('validateGross', () => {
  it('asks for a salary when empty', () => {
    expect(validateGross('  ')).toEqual({ value: null, error: 'REQUIRED' })
  })

  it('accepts up to 3 decimals and ignores thousands commas', () => {
    expect(validateGross('2,700.500')).toEqual({ value: '2700.500', error: null })
    expect(validateGross('2700')).toEqual({ value: '2700', error: null })
  })

  it('refuses letters and more than 3 decimals', () => {
    expect(validateGross('abc').error).toBe('FORMAT')
    expect(validateGross('2700.5555').error).toBe('FORMAT')
    expect(validateGross('-5').error).toBe('FORMAT')
  })

  it('refuses zero', () => {
    expect(validateGross('0').error).toBe('POSITIVE')
    expect(validateGross('0.000').error).toBe('POSITIVE')
  })
})
