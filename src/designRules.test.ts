import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

function files(dir: string, extension: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? files(path, extension) : path.endsWith(extension) ? [path] : []
  })
}

const SRC = join(process.cwd(), 'src')
const css = files(SRC, '.css').map((path) => ({ path, text: readFileSync(path, 'utf8') }))
const sources = files(SRC, '.tsx')
  .filter((path) => !path.endsWith('.test.tsx'))
  .map((path) => ({
    path,
    text: readFileSync(path, 'utf8'),
  }))

function isGreen(hex: string): boolean {
  const value = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1)
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16))
  return g > r + 15 && g > b + 15
}

describe('design rules', () => {
  it('uses no green anywhere in the CSS', () => {
    const colours = css.flatMap(({ path, text }) =>
      (text.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) ?? []).map((hex) => ({ path, hex })),
    )
    expect(colours.length).toBeGreaterThan(20)
    expect(colours.filter(({ hex }) => isGreen(hex))).toEqual([])
    expect(
      css.filter(({ text }) => /\bgreen\b|rgb\(|hsl\(/i.test(text.replace(/\/\*[\s\S]*?\*\//g, ''))),
    ).toEqual([])
  })

  it('uses no gradients', () => {
    expect(css.filter(({ text }) => /gradient/i.test(text))).toEqual([])
  })

  it('uses no icon library, UI kit or Tailwind', () => {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>
      devDependencies: Record<string, string>
    }
    const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })
    expect(
      names.filter((name) =>
        /icon|lucide|fontawesome|material|mui|chakra|antd|bootstrap|tailwind/i.test(name),
      ),
    ).toEqual([])
  })

  it('shows the door only on Welcome, Sign in, Payslip and the payroll run', () => {
    const withDoor = sources
      .filter(({ text }) => /<Door\b/.test(text))
      .map(({ path }) => path.split(/[\\/]/).pop())
    expect(withDoor.sort()).toEqual(['PayslipPage.tsx', 'RunPage.tsx', 'SignInPage.tsx', 'WelcomePage.tsx'])
  })

  it('has no emoji in the interface text', () => {
    const emoji = /\p{Extended_Pictographic}/u
    const texts = [
      ...sources,
      ...files(join(SRC, 'i18n', 'locales'), '.json').map((path) => ({
        path,
        text: readFileSync(path, 'utf8'),
      })),
    ]
    expect(texts.filter(({ text }) => emoji.test(text)).map(({ path }) => path)).toEqual([])
  })

  it('names the sidi bou said font', () => {
    expect(css.find(({ path }) => path.endsWith('tokens.css'))?.text).toContain("'Readex Pro'")
  })

  it('uses logical CSS properties instead of left and right', () => {
    const physical = css.flatMap(({ path, text }) =>
      text
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .split('\n')
        .filter((line) =>
          /^\s*(margin|padding|border)-(left|right)\b|^\s*(left|right)\s*:|text-align:\s*(left|right)/.test(
            line,
          ),
        )
        .map((line) => `${path.split(/[\\/]/).pop()}: ${line.trim()}`),
    )
    expect(physical).toEqual([])
  })
})
