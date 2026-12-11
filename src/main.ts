import './style.css'
import { compareRounds, makeRound, recordRound } from './history'
import { getLanguage, setLanguage } from './i18n'
import { renderDone } from './screens/done'
import { renderPlay, type ProblemResult } from './screens/play'
import { renderSetup, type SetupValues } from './screens/setup'
import { applyTheme, getTheme } from './theme'

const root = document.querySelector<HTMLDivElement>('#app')!

setLanguage(getLanguage())

// The inline script in index.html already set the theme; this also matches the browser bar to it.
const theme = getTheme()
if (theme) applyTheme(theme)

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
  renderPlay(root, values.settings, (results) => finishRound(values, results), showSetup)
}

// Called once per finished round: the round is saved here, so redrawing the done screen never saves it again.
function finishRound(values: SetupValues, results: ProblemResult[]): void {
  const round = makeRound(values.name, values.settings, results, Date.now())
  const previous = recordRound(round)
  root.replaceChildren()
  renderDone(
    root,
    values.name,
    results,
    previous ? compareRounds(round, previous) : null,
    () => startPlay(values),
    showSetup,
  )
}

showSetup()
