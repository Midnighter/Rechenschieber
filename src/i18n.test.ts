import { afterEach, describe, expect, it, vi } from 'vitest'
import { detectLanguage, getLanguage, t } from './i18n'

function stubBrowser(saved: string | null, languages: string[] = ['en']) {
  vi.stubGlobal('localStorage', { getItem: () => saved })
  vi.stubGlobal('navigator', { languages })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('detectLanguage', () => {
  it('matches region subtags by their primary subtag', () => {
    expect(detectLanguage(['de-AT'])).toBe('de')
    expect(detectLanguage(['da-DK'])).toBe('da')
    expect(detectLanguage(['EN-gb'])).toBe('en')
  })

  it('uses the first supported language in order of preference', () => {
    expect(detectLanguage(['fr-FR', 'da', 'de'])).toBe('da')
    expect(detectLanguage(['de', 'da'])).toBe('de')
  })

  it('falls back to English when nothing matches', () => {
    expect(detectLanguage(['nb', 'sv-SE'])).toBe('en')
    expect(detectLanguage([])).toBe('en')
  })
})

describe('getLanguage', () => {
  it('prefers a valid saved choice over the browser languages', () => {
    stubBrowser('da', ['de'])
    expect(getLanguage()).toBe('da')
  })

  it('ignores an invalid saved choice', () => {
    stubBrowser('xx', ['de-CH'])
    expect(getLanguage()).toBe('de')
  })
})

describe('t', () => {
  it('replaces placeholders in the current language', () => {
    stubBrowser('de')
    expect(t('congrats', { name: 'Mia' })).toBe('Super gemacht, Mia!')
    stubBrowser('en')
    expect(t('progress', { current: 3, total: 10 })).toBe('3 of 10')
  })

  it('leaves placeholders without a value untouched', () => {
    stubBrowser('en')
    expect(t('totalTime', { time: '2:37' })).toBe('You needed 2:37')
    expect(t('progress', { current: 1 })).toBe('1 of {total}')
  })

  it('returns messages without placeholders unchanged', () => {
    stubBrowser('da')
    expect(t('playAgain')).toBe('Spil igen')
  })
})
