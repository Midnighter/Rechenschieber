import type { Comparison } from '../history'
import { getLanguage, t } from '../i18n'
import type { ProblemResult } from './play'
import './done.css'

const CONFETTI_COLORS = [
  'var(--primary)',
  'var(--success)',
  'var(--error)',
  'var(--accent)',
  'var(--primary-ink)',
  'var(--focus)',
]
const CONFETTI_COUNT = 28

export function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000)) || 0
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const minutesText = t(minutes === 1 ? 'timeMinute' : 'timeMinutes', { n: minutes })
  const secondsText = t(seconds === 1 ? 'timeSecond' : 'timeSeconds', { n: seconds })
  if (minutes === 0) return secondsText
  if (seconds === 0) return minutesText
  return t('timeJoin', { minutes: minutesText, seconds: secondsText })
}

export function formatSeconds(ms: number): string {
  const format = new Intl.NumberFormat(getLanguage(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return t('detailSeconds', { n: format.format(ms / 1000) })
}

export function formatMistakes(count: number): string {
  if (count === 0) return t('firstTry')
  return t(count === 1 ? 'mistake' : 'mistakes', { n: count })
}

export function formatComparison(comparison: Comparison): string {
  if (comparison.kind === 'same') return t('compareSame')
  const time = formatTime(comparison.seconds * 1000)
  return t(comparison.kind === 'faster' ? 'compareFaster' : 'compareSlower', { time })
}

export function formatFewerMistakes(count: number): string {
  return t(count === 1 ? 'fewerMistake' : 'fewerMistakes', { n: count })
}

function createComparison(comparison: Comparison): HTMLElement {
  const box = document.createElement('div')
  box.className = 'done-compare'
  const line = document.createElement('p')
  line.className = `done-compare-line is-${comparison.kind}`
  line.textContent = formatComparison(comparison)
  box.append(line)
  if (comparison.fewerMistakes > 0) {
    const mistakes = document.createElement('p')
    mistakes.className = 'done-compare-mistakes'
    mistakes.textContent = formatFewerMistakes(comparison.fewerMistakes)
    box.append(mistakes)
  }
  return box
}

function formatProblem({ problem }: ProblemResult): string {
  return `${problem.a} ${problem.op === '-' ? '−' : '+'} ${problem.b} = ${problem.answer}`
}

function createDetails(results: ProblemResult[]): { toggle: HTMLButtonElement; panel: HTMLElement } {
  const panel = document.createElement('section')
  panel.id = 'done-details'
  panel.className = 'done-details'
  panel.hidden = true
  panel.setAttribute('aria-label', t('detailsTitle'))

  const wrongTotal = results.reduce((sum, r) => sum + r.wrongAttempts, 0)
  const summary = document.createElement('p')
  summary.className = 'done-details-summary'
  summary.textContent = wrongTotal === 0 ? t('noMistakes') : t('mistakesTotal', { n: wrongTotal })

  const list = document.createElement('ol')
  list.className = 'done-list'
  for (const result of results) {
    const row = document.createElement('li')
    row.className = 'done-row'
    const problem = document.createElement('span')
    problem.className = 'done-row-problem'
    problem.textContent = formatProblem(result)
    const time = document.createElement('span')
    time.className = 'done-row-time'
    time.textContent = formatSeconds(result.ms)
    const mistakes = document.createElement('span')
    mistakes.className = `done-row-mistakes ${result.wrongAttempts === 0 ? 'is-ok' : 'is-wrong'}`
    mistakes.textContent = formatMistakes(result.wrongAttempts)
    row.append(problem, time, mistakes)
    list.append(row)
  }
  panel.append(summary, list)

  const toggle = document.createElement('button')
  toggle.type = 'button'
  toggle.className = 'btn btn-secondary done-toggle'
  toggle.textContent = t('showDetails')
  toggle.setAttribute('aria-expanded', 'false')
  toggle.setAttribute('aria-controls', panel.id)
  toggle.addEventListener('click', () => {
    const open = panel.hidden
    panel.hidden = !open
    toggle.setAttribute('aria-expanded', String(open))
    toggle.textContent = t(open ? 'hideDetails' : 'showDetails')
  })
  return { toggle, panel }
}

function createConfetti(): HTMLElement {
  const burst = document.createElement('div')
  burst.className = 'done-confetti'
  burst.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < CONFETTI_COUNT; i++) {
    const piece = document.createElement('span')
    // Spread the pieces evenly around the emoji, with a varying distance.
    const angle = (i / CONFETTI_COUNT) * 2 * Math.PI + (i % 3) * 0.2
    const distance = 90 + ((i * 37) % 60)
    piece.style.setProperty('--dx', `${Math.round(Math.cos(angle) * distance)}px`)
    piece.style.setProperty('--dy', `${Math.round(Math.sin(angle) * distance * 0.7)}px`)
    piece.style.setProperty('--rot', `${(i * 71) % 360}deg`)
    piece.style.setProperty('--delay', `${(i % 7) * 40}ms`)
    piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length]
    if (i % 3 === 0) piece.style.borderRadius = '50%'
    burst.append(piece)
  }
  return burst
}

export function renderDone(
  root: HTMLElement,
  name: string,
  results: ProblemResult[],
  comparison: Comparison | null,
  onPlayAgain: () => void,
  onChangeSettings: () => void,
): void {
  const screen = document.createElement('main')
  screen.className = 'screen done'

  const hero = document.createElement('div')
  hero.className = 'done-hero'
  const emoji = document.createElement('div')
  emoji.className = 'done-emoji'
  emoji.setAttribute('aria-hidden', 'true')
  emoji.textContent = '🎉'
  hero.append(createConfetti(), emoji)

  const heading = document.createElement('h1')
  heading.className = 'done-heading'
  heading.textContent = t('congrats', { name })

  const time = document.createElement('p')
  time.className = 'done-time'
  time.textContent = t('totalTime', { time: formatTime(results.reduce((sum, r) => sum + r.ms, 0)) })

  const actions = document.createElement('div')
  actions.className = 'done-actions'
  const playAgain = document.createElement('button')
  playAgain.type = 'button'
  playAgain.className = 'btn btn-primary done-btn'
  playAgain.textContent = t('playAgain')
  playAgain.addEventListener('click', onPlayAgain)
  const changeSettings = document.createElement('button')
  changeSettings.type = 'button'
  changeSettings.className = 'btn btn-secondary done-btn'
  changeSettings.textContent = t('changeSettings')
  changeSettings.addEventListener('click', onChangeSettings)
  actions.append(playAgain, changeSettings)

  const { toggle, panel } = createDetails(results)

  screen.append(hero, heading, time)
  if (comparison) screen.append(createComparison(comparison))
  screen.append(actions, toggle, panel)
  root.replaceChildren(screen)
  playAgain.focus()
}
