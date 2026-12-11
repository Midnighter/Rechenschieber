import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { THEMES } from '../src/theme'

// Runs axe on every screen state of the built app, in every theme and language.

const LANGS = ['en', 'de', 'da'] as const
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

// The device default (no saved theme) follows the color scheme; every saved theme does not.
const CONFIGS = [
  { theme: null, scheme: 'light' as const },
  { theme: null, scheme: 'dark' as const },
  ...THEMES.map(({ id }) => ({ theme: id, scheme: 'light' as const })),
]

async function check(page: Page, state: string, found: string[], context: string): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  for (const violation of violations)
    for (const node of violation.nodes)
      found.push(`${violation.id} (${violation.impact}) at ${node.target.join(' ')} [${context}, state ${state}]`)
}

// Types the right answer, or a wrong one, read from the problem on screen.
async function answer(page: Page, right: boolean): Promise<void> {
  const [a, op, b] = (await page.locator('.play-problem').innerText()).replace('−', '-').split(/\s+/)
  const value = op === '-' ? +a - +b : +a + +b
  await page.fill('#play-answer', String(right ? value : value + 1))
  await page.keyboard.press('Enter')
}

async function fillSetup(page: Page): Promise<void> {
  await page.fill('#setup-name', 'Mia')
  await page.fill('#setup-from', '1')
  await page.fill('#setup-to', '5')
  await page.fill('#setup-count', '2')
}

for (const { theme, scheme } of CONFIGS) {
  const themeName = theme ?? `device default, ${scheme}`
  test.describe(`theme: ${themeName}`, () => {
    test.use({ colorScheme: scheme })

    for (const lang of LANGS) {
      test(`no axe violations in ${lang}`, async ({ page }) => {
        const found: string[] = []
        const context = `theme ${themeName}, language ${lang}`
        const errors: string[] = []
        page.on('pageerror', (error) => errors.push(error.message))
        await page.addInitScript(
          ([savedTheme, savedLang]) => {
            localStorage.setItem('rechenschieber.lang', savedLang)
            if (savedTheme) localStorage.setItem('rechenschieber.theme', savedTheme)
          },
          [theme, lang] as const,
        )

        await page.goto('/')
        await page.waitForSelector('.setup-form')
        // The empty name field already shows its validation error.
        await expect(page.locator('.setup-message')).not.toBeEmpty()
        await check(page, 'setup with error', found, context)

        await fillSetup(page)
        await check(page, 'setup valid', found, context)

        await page.click('.setup-form button[type=submit]')
        await page.waitForSelector('.play-problem')
        await check(page, 'play', found, context)

        await answer(page, false)
        await check(page, 'play after a wrong answer', found, context)

        // Arms the stop button; a second tap would end the round.
        await page.click('.play-stop')
        await expect(page.locator('.play-stop.is-armed')).toBeVisible()
        await check(page, 'play with stop armed', found, context)

        // Confirming the stop returns to the setup, which keeps the values: start a fresh round.
        await page.click('.play-stop')
        await page.waitForSelector('.setup-form')
        await page.click('.setup-form button[type=submit]')
        await page.waitForSelector('.play-problem')

        await answer(page, true)
        await check(page, 'play after a correct answer', found, context)

        await page.waitForSelector('.play-problem:not(:has(.play-answer))')
        await answer(page, true)
        await page.waitForSelector('[aria-controls]')
        await check(page, 'done', found, context)

        await page.click('[aria-controls]')
        await check(page, 'done with details open', found, context)

        expect(errors, `page errors in ${context}`).toEqual([])
        if (found.length > 0)
          throw new Error(`${found.length} axe violation(s):\n${found.map((line) => `  ${line}`).join('\n')}`)
      })
    }
  })
}
