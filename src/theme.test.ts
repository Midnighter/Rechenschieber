import { afterEach, describe, expect, it, vi } from 'vitest'
import indexHtml from '../index.html?raw'
import { THEMES, defaultTheme, getTheme, saveTheme } from './theme'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('getTheme', () => {
  it('returns a valid saved choice', () => {
    vi.stubGlobal('localStorage', { getItem: () => 'swamp' })
    expect(getTheme()).toBe('swamp')
  })

  it('returns null without a saved choice or with an invalid one', () => {
    vi.stubGlobal('localStorage', { getItem: () => null })
    expect(getTheme()).toBeNull()
    vi.stubGlobal('localStorage', { getItem: () => 'neon' })
    expect(getTheme()).toBeNull()
  })

  it('returns null when storage is blocked', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new DOMException('blocked', 'SecurityError')
      },
    })
    expect(getTheme()).toBeNull()
  })
})

describe('saveTheme', () => {
  it('stores the choice', () => {
    const setItem = vi.fn()
    vi.stubGlobal('localStorage', { setItem })
    saveTheme('ocean')
    expect(setItem).toHaveBeenCalledWith('rechenschieber.theme', 'ocean')
  })

  it('does not throw when storage is blocked', () => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new DOMException('blocked', 'SecurityError')
      },
    })
    expect(() => saveTheme('ocean')).not.toThrow()
  })
})

describe('defaultTheme', () => {
  it('follows the device color scheme', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    expect(defaultTheme()).toBe('starship')
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    expect(defaultTheme()).toBe('original')
  })
})

describe('index.html', () => {
  // The inline script cannot import THEMES, so it carries its own copy of the key and the ids.
  it('applies the same saved themes before first paint', () => {
    const script = indexHtml.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? ''
    expect(script).toContain("'rechenschieber.theme'")
    const ids = script.match(/\[([^\]]*)\]/)?.[1].match(/[a-z]+/g)
    expect(ids).toEqual(THEMES.map((th) => th.id))
  })
})
