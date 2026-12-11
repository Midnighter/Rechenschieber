import type { MessageKey } from './i18n'

export type Theme =
  | 'original'
  | 'ice'
  | 'aloha'
  | 'ocean'
  | 'toys'
  | 'swamp'
  | 'marigold'
  | 'starship'

// The colors of each theme live in style.css, in a block selected by data-theme.
export const THEMES: { id: Theme; name: MessageKey }[] = [
  { id: 'original', name: 'themeOriginal' },
  { id: 'ice', name: 'themeIce' },
  { id: 'aloha', name: 'themeAloha' },
  { id: 'ocean', name: 'themeOcean' },
  { id: 'toys', name: 'themeToys' },
  { id: 'swamp', name: 'themeSwamp' },
  { id: 'marigold', name: 'themeMarigold' },
  { id: 'starship', name: 'themeStarship' },
]

// Keep in sync with the inline script in index.html, which applies this key before first paint.
const STORAGE_KEY = 'rechenschieber.theme'

function isTheme(value: unknown): value is Theme {
  return THEMES.some((th) => th.id === value)
}

// The saved choice, or null while the child has not picked a theme.
export function getTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isTheme(saved)) return saved
  } catch {
    // storage unavailable (e.g. blocked): follow the device
  }
  return null
}

// What the page shows without a saved choice: the stylesheet follows the device.
export function defaultTheme(): Theme {
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'starship' : 'original'
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // storage unavailable: the choice just won't persist
  }
}

// Shows the theme and matches the mobile browser bar to its background.
export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  root.dataset.theme = theme
  const background = getComputedStyle(root).getPropertyValue('--bg').trim()
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute('content', background)
  }
}
