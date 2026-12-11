import { t } from '../i18n'
import './done.css'

const CONFETTI_COLORS = ['var(--primary)', 'var(--success)', 'var(--error)', '#ffc83d', '#ff7ab8', '#4cc9f0']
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
  totalMs: number,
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
  time.textContent = t('totalTime', { time: formatTime(totalMs) })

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

  screen.append(hero, heading, time, actions)
  root.replaceChildren(screen)
  playAgain.focus()
}
