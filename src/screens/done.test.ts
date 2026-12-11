import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Lang } from '../i18n'
import { formatTime } from './done'

function stubLanguage(lang: Lang) {
  vi.stubGlobal('localStorage', { getItem: () => lang })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('formatTime', () => {
  it('spells out minutes and seconds in English', () => {
    stubLanguage('en')
    expect(formatTime(152000)).toBe('2 minutes and 32 seconds')
    expect(formatTime(157000)).toBe('2 minutes and 37 seconds')
    expect(formatTime(3723000)).toBe('62 minutes and 3 seconds')
  })

  it('spells out minutes and seconds in German', () => {
    stubLanguage('de')
    expect(formatTime(152000)).toBe('2 Minuten und 32 Sekunden')
  })

  it('spells out minutes and seconds in Danish', () => {
    stubLanguage('da')
    expect(formatTime(152000)).toBe('2 minutter og 32 sekunder')
  })

  it('uses the singular for exactly 1', () => {
    stubLanguage('en')
    expect(formatTime(61000)).toBe('1 minute and 1 second')
    stubLanguage('de')
    expect(formatTime(61000)).toBe('1 Minute und 1 Sekunde')
    stubLanguage('da')
    expect(formatTime(61000)).toBe('1 minut og 1 sekund')
  })

  it('does not treat 11 or 21 as singular', () => {
    stubLanguage('en')
    expect(formatTime(671000)).toBe('11 minutes and 11 seconds')
    expect(formatTime(81000)).toBe('1 minute and 21 seconds')
  })

  it('leaves out a zero part', () => {
    stubLanguage('en')
    expect(formatTime(32000)).toBe('32 seconds')
    expect(formatTime(120000)).toBe('2 minutes')
    expect(formatTime(60000)).toBe('1 minute')
    expect(formatTime(1000)).toBe('1 second')
    stubLanguage('de')
    expect(formatTime(32000)).toBe('32 Sekunden')
    expect(formatTime(120000)).toBe('2 Minuten')
    stubLanguage('da')
    expect(formatTime(32000)).toBe('32 sekunder')
    expect(formatTime(120000)).toBe('2 minutter')
  })

  it('shows 0 seconds for a total under half a second', () => {
    stubLanguage('en')
    expect(formatTime(0)).toBe('0 seconds')
    expect(formatTime(499)).toBe('0 seconds')
    stubLanguage('de')
    expect(formatTime(0)).toBe('0 Sekunden')
    stubLanguage('da')
    expect(formatTime(499)).toBe('0 sekunder')
  })

  it('rounds to the nearest second, with .5 rounding up', () => {
    stubLanguage('en')
    expect(formatTime(500)).toBe('1 second')
    expect(formatTime(1499)).toBe('1 second')
    expect(formatTime(1500)).toBe('2 seconds')
  })

  it('carries rounded-up seconds into the next minute', () => {
    stubLanguage('en')
    expect(formatTime(59499)).toBe('59 seconds')
    expect(formatTime(59500)).toBe('1 minute')
    expect(formatTime(119500)).toBe('2 minutes')
    stubLanguage('de')
    expect(formatTime(59500)).toBe('1 Minute')
    stubLanguage('da')
    expect(formatTime(59500)).toBe('1 minut')
  })
})
