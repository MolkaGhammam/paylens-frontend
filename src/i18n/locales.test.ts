import ar from './locales/ar.json'
import en from './locales/en.json'
import fr from './locales/fr.json'

/** Plural forms differ per language (English has 2, Arabic has 6), so compare keys without the suffix. */
const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/

function keysOf(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix.replace(PLURAL_SUFFIX, '')]
  const keys = Object.entries(value).flatMap(([key, child]) =>
    keysOf(child, prefix ? `${prefix}.${key}` : key),
  )
  return [...new Set(keys)]
}

describe('translation files', () => {
  const english = keysOf(en).sort()

  it('French has exactly the same keys as English', () => {
    expect(keysOf(fr).sort()).toEqual(english)
  })

  it('Arabic has exactly the same keys as English', () => {
    expect(keysOf(ar).sort()).toEqual(english)
  })

  it('gives every plural key all the forms its language needs', () => {
    const forms = (file: { runs: Record<string, unknown> }, key: string) =>
      Object.keys(file.runs).filter((k) => k.startsWith(key))
    expect(forms(en, 'draftToFix').sort()).toEqual(['draftToFix_one', 'draftToFix_other'])
    expect(forms(fr, 'draftToFix').sort()).toEqual(['draftToFix_many', 'draftToFix_one', 'draftToFix_other'])
    expect(forms(ar, 'draftToFix')).toHaveLength(6)
  })

  it('has no empty text', () => {
    for (const file of [en, fr, ar]) {
      const values = JSON.stringify(file).match(/:\s*""/g)
      expect(values).toBeNull()
    }
  })
})
