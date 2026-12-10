import i18n from './index'

describe('document language and direction', () => {
  it('starts left to right in English', () => {
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
  })

  it('switches to right to left when Arabic is chosen', async () => {
    await i18n.changeLanguage('ar')
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
  })

  it('goes back to left to right for French', async () => {
    await i18n.changeLanguage('ar')
    await i18n.changeLanguage('fr')
    expect(document.documentElement.lang).toBe('fr')
    expect(document.documentElement.dir).toBe('ltr')
  })

  it('remembers the choice', async () => {
    await i18n.changeLanguage('ar')
    expect(window.localStorage.getItem('paylens.language')).toBe('ar')
  })
})
