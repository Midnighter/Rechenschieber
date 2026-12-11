import './style.css'
import { getLanguage, setLanguage } from './i18n'
import { renderDone } from './screens/done'
import { renderPlay } from './screens/play'
import { renderSetup, type SetupValues } from './screens/setup'

const root = document.querySelector<HTMLDivElement>('#app')!

setLanguage(getLanguage())

let last: SetupValues | null = null

function showSetup(): void {
  root.replaceChildren()
  renderSetup(root, last, (values) => {
    last = values
    startPlay(values)
  })
}

function startPlay(values: SetupValues): void {
  root.replaceChildren()
  renderPlay(root, values.settings, (totalMs) => showDone(values, totalMs))
}

function showDone(values: SetupValues, totalMs: number): void {
  root.replaceChildren()
  renderDone(root, values.name, totalMs, () => startPlay(values), showSetup)
}

showSetup()
