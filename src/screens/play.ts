import './play.css'
import { nextProblem, type Problem, type Settings } from '../generator'
import { t } from '../i18n'

const MAX_DIGITS = 4
const NEXT_DELAY_MS = 500
const WRONG_MS = 450
const CONFIRM_MS = 4000

export interface ProblemResult {
  problem: Problem
  ms: number
  wrongAttempts: number
}

type PadKey = { label: string; digit?: string; action?: 'back' | 'ok' }

const PAD: PadKey[] = [
  ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => ({ label: d, digit: d })),
  { label: '⌫', action: 'back' },
  { label: '0', digit: '0' },
  { label: 'OK', action: 'ok' },
]

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

export function renderPlay(
  root: HTMLElement,
  settings: Settings,
  onFinish: (results: ProblemResult[]) => void,
  onAbort: () => void,
): void {
  let problem: Problem = nextProblem(settings, null)
  let index = 1
  let startedAt = 0
  const results: ProblemResult[] = []
  let wrongAttempts = 0
  let locked = false
  let wrongTimer: number | undefined
  let nextTimer: number | undefined
  let confirmTimer: number | undefined

  const screen = el('main', 'screen play')
  const heading = el('h1', 'visually-hidden', t('playHeading'))
  const top = el('div', 'play-top')
  const progress = el('p', 'play-progress')
  // The first tap only arms the button; a second tap within CONFIRM_MS aborts the round.
  const stop = el('button', 'play-stop')
  stop.type = 'button'
  // The visible text is the button's name, so voice control ("tap Stop") works;
  // the longer explanation is its description.
  const stopHint = el('span')
  stopHint.hidden = true
  stopHint.id = 'play-stop-hint'
  stop.setAttribute('aria-describedby', stopHint.id)
  const question = el('p', 'play-problem')
  question.setAttribute('aria-live', 'polite')

  const form = el('form', 'play-form')
  form.noValidate = true
  const label = el('label', 'visually-hidden', t('answerLabel'))
  label.htmlFor = 'play-answer'
  const input = el('input', 'play-input')
  input.id = 'play-answer'
  input.type = 'text'
  input.inputMode = 'none'
  input.autocomplete = 'off'
  input.maxLength = MAX_DIGITS
  input.enterKeyHint = 'done'

  const pad = el('div', 'play-pad')
  const buttons = PAD.map((key) => {
    const btn = el('button', `btn ${key.action === 'ok' ? 'btn-primary' : 'btn-secondary'}`, key.label)
    btn.type = key.action === 'ok' ? 'submit' : 'button'
    if (key.action === 'back') btn.setAttribute('aria-label', t('backspace'))
    if (key.action === 'ok') btn.textContent = t('ok')
    btn.addEventListener('click', () => {
      if (key.digit !== undefined && !locked && input.value.length < MAX_DIGITS) {
        input.value += key.digit
      } else if (key.action === 'back' && !locked) {
        input.value = input.value.slice(0, -1)
      }
      input.focus()
    })
    return btn
  })
  pad.append(...buttons)
  form.append(label, input, pad)
  top.append(progress, stop, stopHint)
  screen.append(heading, top, question, form)
  root.replaceChildren(screen)

  function setArmed(armed: boolean): void {
    window.clearTimeout(confirmTimer)
    stop.classList.toggle('is-armed', armed)
    if (armed) {
      stop.textContent = t('stopConfirm')
    } else {
      // The cross is decoration; screen readers and voice control skip it.
      const cross = el('span', undefined, '✕ ')
      cross.setAttribute('aria-hidden', 'true')
      stop.replaceChildren(cross, t('stop'))
    }
    stopHint.textContent = t(armed ? 'stopConfirmHint' : 'stopHint')
    if (armed) confirmTimer = window.setTimeout(() => setArmed(false), CONFIRM_MS)
  }

  function abort(): void {
    window.clearTimeout(wrongTimer)
    window.clearTimeout(nextTimer)
    window.clearTimeout(confirmTimer)
    locked = true
    onAbort()
  }

  function toggleStop(): void {
    if (stop.classList.contains('is-armed')) abort()
    else setArmed(true)
  }

  function renderQuestion(answer?: number): void {
    const op = problem.op === '-' ? '−' : '+'
    question.replaceChildren(`${problem.a} ${op} ${problem.b} = `)
    question.append(el('span', answer === undefined ? 'play-unknown' : 'play-answer', String(answer ?? '?')))
  }

  function showProblem(): void {
    window.clearTimeout(wrongTimer)
    input.classList.remove('is-wrong', 'is-correct')
    input.value = ''
    progress.textContent = t('progress', { current: index, total: settings.count })
    renderQuestion()
    locked = false
    wrongAttempts = 0
    input.focus()
    startedAt = performance.now()
  }

  function reject(): void {
    input.value = ''
    // Remove and re-add the class so the shake restarts on repeated mistakes.
    input.classList.remove('is-wrong')
    void input.offsetWidth
    input.classList.add('is-wrong')
    window.clearTimeout(wrongTimer)
    wrongTimer = window.setTimeout(() => input.classList.remove('is-wrong'), WRONG_MS)
  }

  function submit(): void {
    if (locked || input.value === '') return
    if (Number(input.value) !== problem.answer) {
      wrongAttempts++
      reject()
      return
    }
    results.push({ problem, ms: performance.now() - startedAt, wrongAttempts })
    locked = true
    window.clearTimeout(wrongTimer)
    input.classList.remove('is-wrong')
    input.classList.add('is-correct')
    renderQuestion(problem.answer)
    nextTimer = window.setTimeout(() => {
      if (index >= settings.count) {
        window.clearTimeout(confirmTimer)
        onFinish(results)
        return
      }
      index++
      problem = nextProblem(settings, problem)
      showProblem()
    }, NEXT_DELAY_MS)
  }

  input.addEventListener('input', () => {
    input.value = locked
      ? String(problem.answer)
      : input.value.replace(/\D/g, '').slice(0, MAX_DIGITS)
  })

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    submit()
  })

  stop.addEventListener('click', toggleStop)

  // Escape arms and confirms the stop button, like tapping it.
  screen.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.repeat) toggleStop()
  })

  // Keep focus in the field so a physical keyboard always works.
  screen.addEventListener('mousedown', (event) => {
    if (event.target !== input) event.preventDefault()
  })
  screen.addEventListener('click', () => input.focus())

  setArmed(false)
  showProblem()
}
