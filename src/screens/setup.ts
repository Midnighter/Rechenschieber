import { canGenerate, type Op, type Settings } from '../generator'
import { LANGUAGES, getLanguage, setLanguage, t, type MessageKey } from '../i18n'
import { THEMES, applyTheme, defaultTheme, getTheme, saveTheme } from '../theme'
import './setup.css'

export interface SetupValues {
  name: string
  settings: Settings
}

// What is currently typed into the form, as raw text, so it survives a language switch.
interface FormState {
  name: string
  min: string
  max: string
  plus: boolean
  minus: boolean
  count: string
}

const LIMIT_MIN = 0
const LIMIT_MAX = 1000
const COUNT_MIN = 1
const COUNT_MAX = 100

function toFormState(initial: SetupValues | null): FormState {
  if (!initial) return { name: '', min: '1', max: '20', plus: true, minus: false, count: '15' }
  const { settings } = initial
  return {
    name: initial.name,
    min: String(settings.min),
    max: String(settings.max),
    plus: settings.ops.includes('+'),
    minus: settings.ops.includes('-'),
    count: String(settings.count),
  }
}

function parseNumber(text: string): number {
  return text.trim() === '' ? NaN : Number(text)
}

function inLimits(n: number): boolean {
  return Number.isInteger(n) && n >= LIMIT_MIN && n <= LIMIT_MAX
}

// Returns the first problem with the form (as a message key), or the values to start with.
function validate(state: FormState): { error: MessageKey } | { values: SetupValues } {
  const name = state.name.trim()
  const min = parseNumber(state.min)
  const max = parseNumber(state.max)
  const count = parseNumber(state.count)
  const ops: Op[] = []
  if (state.plus) ops.push('+')
  if (state.minus) ops.push('-')

  if (name === '') return { error: 'nameRequired' }
  if (!inLimits(min) || !inLimits(max)) return { error: 'rangeLimit' }
  if (min > max) return { error: 'rangeInvalid' }
  if (ops.length === 0) return { error: 'opsRequired' }
  if (!Number.isInteger(count) || count < COUNT_MIN || count > COUNT_MAX) {
    return { error: 'countInvalid' }
  }
  const settings: Settings = { min, max, ops, count }
  if (!canGenerate(settings)) return { error: 'noProblems' }
  return { values: { name, settings } }
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  children: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

function textField(
  id: string,
  label: string,
  props: Partial<HTMLInputElement>,
): { field: HTMLElement; input: HTMLInputElement } {
  const input = el('input', { id, ...props })
  const field = el('div', { className: 'field' }, [el('label', { htmlFor: id, textContent: label }), input])
  return { field, input }
}

function numberField(id: string, label: string, value: string, min: number, max: number) {
  return textField(id, label, {
    type: 'number',
    value,
    min: String(min),
    max: String(max),
    step: '1',
    inputMode: 'numeric',
  })
}

function checkbox(label: string, checked: boolean): { label: HTMLElement; input: HTMLInputElement } {
  const input = el('input', { type: 'checkbox', checked })
  return { label: el('label', { className: 'setup-check' }, [input, label]), input }
}

export function renderSetup(
  root: HTMLElement,
  initial: SetupValues | null,
  onStart: (values: SetupValues) => void,
): void {
  show(root, toFormState(initial), onStart)
}

function show(root: HTMLElement, state: FormState, onStart: (values: SetupValues) => void): void {
  const current = getLanguage()

  const langs = el(
    'div',
    { className: 'setup-langs' },
    LANGUAGES.map((l) => {
      const button = el('button', { type: 'button', className: 'setup-lang', lang: l.code }, [
        el('span', { textContent: l.flag }),
      ])
      button.firstElementChild!.setAttribute('aria-hidden', 'true')
      button.setAttribute('aria-label', l.name)
      button.setAttribute('aria-pressed', String(l.code === current))
      button.addEventListener('click', () => {
        if (l.code === current) return
        setLanguage(l.code)
        show(root, state, onStart)
        root.querySelector<HTMLElement>(`.setup-lang[lang="${l.code}"]`)?.focus()
      })
      return button
    }),
  )

  const activeTheme = getTheme() ?? defaultTheme()

  const themes = el(
    'div',
    { className: 'setup-themes' },
    THEMES.map((th) => {
      // The dot carries data-theme, so it shows its own theme's colors on any page theme.
      const dot = el('span', { className: 'setup-theme-dot' })
      dot.dataset.theme = th.id
      dot.setAttribute('aria-hidden', 'true')
      const button = el('button', { type: 'button', className: 'setup-theme' }, [dot])
      button.dataset.id = th.id
      button.setAttribute('aria-label', t(th.name))
      button.setAttribute('aria-pressed', String(th.id === activeTheme))
      button.addEventListener('click', () => {
        saveTheme(th.id)
        applyTheme(th.id)
        show(root, state, onStart)
        root.querySelector<HTMLElement>(`.setup-theme[data-id="${th.id}"]`)?.focus()
      })
      return button
    }),
  )

  const name = textField('setup-name', t('nameLabel'), {
    type: 'text',
    value: state.name,
    autocomplete: 'off',
    maxLength: 40,
  })
  const from = numberField('setup-from', t('rangeFrom'), state.min, LIMIT_MIN, LIMIT_MAX)
  const to = numberField('setup-to', t('rangeTo'), state.max, LIMIT_MIN, LIMIT_MAX)
  const plus = checkbox(t('addition'), state.plus)
  const minus = checkbox(t('subtraction'), state.minus)
  const count = textField('setup-count', t('countLabel'), {
    type: 'number',
    value: state.count,
    min: String(COUNT_MIN),
    max: String(COUNT_MAX),
    step: '1',
    inputMode: 'numeric',
  })

  const message = el('p', { className: 'setup-message', id: 'setup-message' })
  message.setAttribute('role', 'status')
  const start = el('button', { type: 'submit', className: 'btn btn-primary', textContent: t('start') })
  start.setAttribute('aria-describedby', 'setup-message')

  const form = el('form', { className: 'setup-form', noValidate: true }, [
    name.field,
    el('fieldset', {}, [
      el('legend', { textContent: t('rangeLabel') }),
      el('div', { className: 'setup-row' }, [from.field, to.field]),
    ]),
    el('fieldset', {}, [
      el('legend', { textContent: t('opsLabel') }),
      el('div', { className: 'setup-checks' }, [plus.label, minus.label]),
    ]),
    count.field,
    message,
    start,
  ])

  const update = (): void => {
    state.name = name.input.value
    state.min = from.input.value
    state.max = to.input.value
    state.plus = plus.input.checked
    state.minus = minus.input.checked
    state.count = count.input.value
    const result = validate(state)
    message.textContent = 'error' in result ? t(result.error) : ''
    start.disabled = 'error' in result
  }

  form.addEventListener('input', update)
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    update()
    const result = validate(state)
    if ('values' in result) onStart(result.values)
  })
  update()

  const screen = el('main', { className: 'screen setup' }, [
    el('h1', { textContent: t('appTitle') }),
    langs,
    themes,
    form,
  ])
  root.replaceChildren(screen)
}
