export type Lang = 'en' | 'de' | 'da'

export const LANGUAGES: { code: Lang; flag: string; name: string }[] = [
  { code: 'en', flag: '🇬🇧', name: 'English' },
  { code: 'de', flag: '🇩🇪', name: 'Deutsch' },
  { code: 'da', flag: '🇩🇰', name: 'Dansk' },
]

const STORAGE_KEY = 'rechenschieber.lang'

const en = {
  appTitle: 'Rechenschieber',
  nameLabel: 'What is your name?',
  rangeLabel: 'Number range',
  rangeFrom: 'from',
  rangeTo: 'to',
  opsLabel: 'What do you want to practise?',
  addition: 'Plus',
  subtraction: 'Minus',
  countLabel: 'How many problems?',
  start: "Let's go!",
  nameRequired: 'Please type in your name.',
  rangeInvalid: 'The first number must not be bigger than the second number.',
  rangeLimit: 'Numbers must be between 0 and 1000.',
  opsRequired: 'Please choose plus, minus or both.',
  countInvalid: 'Please choose between 1 and 100 problems.',
  noProblems: 'There are no problems for these numbers. Try a bigger range!',
  progress: '{current} of {total}',
  answerLabel: 'Your answer',
  ok: 'OK',
  backspace: 'Delete last digit',
  playHeading: 'Practice round',
  stop: 'Quit',
  stopConfirm: 'Really quit?',
  stopHint: 'Ends this round and goes back to the settings',
  stopConfirmHint: 'Tap again to end this round',
  congrats: 'Well done, {name}!',
  totalTime: 'You needed {time}',
  timeMinute: '{n} minute',
  timeMinutes: '{n} minutes',
  timeSecond: '{n} second',
  timeSeconds: '{n} seconds',
  timeJoin: '{minutes} and {seconds}',
  playAgain: 'Play again',
  changeSettings: 'Change settings',
  showDetails: 'Show details',
  hideDetails: 'Hide details',
  detailsTitle: 'Your problems',
  detailSeconds: '{n} s',
  firstTry: '✓ first try',
  mistake: '{n} mistake',
  mistakes: '{n} mistakes',
  mistakesTotal: 'Mistakes in total: {n}',
  noMistakes: 'No mistakes at all!',
  compareFaster: 'You were {time} faster than last time! 🚀',
  compareSlower: "Last time you were {time} faster. Keep practising, you'll get there!",
  compareSame: 'Exactly as fast as last time!',
  fewerMistake: '{n} fewer mistake than last time!',
  fewerMistakes: '{n} fewer mistakes than last time!',
  languageLabel: 'Language',
  themeLabel: 'Colours',
  themeOriginal: 'Original',
  themeIce: 'Ice Palace',
  themeAloha: 'Aloha',
  themeOcean: 'Ocean Voyage',
  themeToys: 'Toy Box',
  themeSwamp: 'Swamp',
  themeMarigold: 'Marigold Night',
  themeStarship: 'Starship',
} as const

export type MessageKey = keyof typeof en

type Messages = Record<MessageKey, string>

const de: Messages = {
  appTitle: 'Rechenschieber',
  nameLabel: 'Wie heißt du?',
  rangeLabel: 'Zahlenraum',
  rangeFrom: 'von',
  rangeTo: 'bis',
  opsLabel: 'Was möchtest du üben?',
  addition: 'Plus',
  subtraction: 'Minus',
  countLabel: 'Wie viele Aufgaben?',
  start: "Los geht's!",
  nameRequired: 'Bitte gib deinen Namen ein.',
  rangeInvalid: 'Die erste Zahl darf nicht größer sein als die zweite.',
  rangeLimit: 'Die Zahlen müssen zwischen 0 und 1000 liegen.',
  opsRequired: 'Bitte wähle Plus, Minus oder beides.',
  countInvalid: 'Bitte wähle zwischen 1 und 100 Aufgaben.',
  noProblems: 'Für diese Zahlen gibt es keine Aufgaben. Probiere einen größeren Zahlenraum!',
  progress: '{current} von {total}',
  answerLabel: 'Deine Antwort',
  ok: 'OK',
  backspace: 'Letzte Ziffer löschen',
  playHeading: 'Übungsrunde',
  stop: 'Abbrechen',
  stopConfirm: 'Wirklich abbrechen?',
  stopHint: 'Bricht die Runde ab und geht zurück zu den Einstellungen',
  stopConfirmHint: 'Tippe noch einmal, um die Runde abzubrechen',
  congrats: 'Super gemacht, {name}!',
  totalTime: 'Du hast {time} gebraucht',
  timeMinute: '{n} Minute',
  timeMinutes: '{n} Minuten',
  timeSecond: '{n} Sekunde',
  timeSeconds: '{n} Sekunden',
  timeJoin: '{minutes} und {seconds}',
  playAgain: 'Nochmal spielen',
  changeSettings: 'Einstellungen ändern',
  showDetails: 'Details anzeigen',
  hideDetails: 'Details ausblenden',
  detailsTitle: 'Deine Aufgaben',
  detailSeconds: '{n} s',
  firstTry: '✓ gleich richtig',
  mistake: '{n} Fehler',
  mistakes: '{n} Fehler',
  mistakesTotal: 'Fehler insgesamt: {n}',
  noMistakes: 'Kein einziger Fehler!',
  compareFaster: 'Du warst {time} schneller als beim letzten Mal! 🚀',
  compareSlower: 'Beim letzten Mal warst du {time} schneller. Übe weiter, du schaffst das!',
  compareSame: 'Genau so schnell wie beim letzten Mal!',
  fewerMistake: '{n} Fehler weniger als beim letzten Mal!',
  fewerMistakes: '{n} Fehler weniger als beim letzten Mal!',
  languageLabel: 'Sprache',
  themeLabel: 'Farben',
  themeOriginal: 'Original',
  themeIce: 'Eispalast',
  themeAloha: 'Aloha',
  themeOcean: 'Meeresreise',
  themeToys: 'Spielzeugkiste',
  themeSwamp: 'Sumpf',
  themeMarigold: 'Ringelblumen-Nacht',
  themeStarship: 'Raumschiff',
}

const da: Messages = {
  appTitle: 'Rechenschieber',
  nameLabel: 'Hvad hedder du?',
  rangeLabel: 'Talområde',
  rangeFrom: 'fra',
  rangeTo: 'til',
  opsLabel: 'Hvad vil du øve?',
  addition: 'Plus',
  subtraction: 'Minus',
  countLabel: 'Hvor mange opgaver?',
  start: 'Af sted!',
  nameRequired: 'Skriv dit navn.',
  rangeInvalid: 'Det første tal må ikke være større end det andet tal.',
  rangeLimit: 'Tallene skal være mellem 0 og 1000.',
  opsRequired: 'Vælg plus, minus eller begge dele.',
  countInvalid: 'Vælg mellem 1 og 100 opgaver.',
  noProblems: 'Der er ingen opgaver til disse tal. Prøv et større talområde!',
  progress: '{current} af {total}',
  answerLabel: 'Dit svar',
  ok: 'OK',
  backspace: 'Slet sidste ciffer',
  playHeading: 'Øverunde',
  stop: 'Afbryd',
  stopConfirm: 'Vil du afbryde?',
  stopHint: 'Afbryder runden og går tilbage til indstillingerne',
  stopConfirmHint: 'Tryk igen for at afbryde runden',
  congrats: 'Godt klaret, {name}!',
  totalTime: 'Du brugte {time}',
  timeMinute: '{n} minut',
  timeMinutes: '{n} minutter',
  timeSecond: '{n} sekund',
  timeSeconds: '{n} sekunder',
  timeJoin: '{minutes} og {seconds}',
  playAgain: 'Spil igen',
  changeSettings: 'Ret indstillinger',
  showDetails: 'Vis detaljer',
  hideDetails: 'Skjul detaljer',
  detailsTitle: 'Dine opgaver',
  detailSeconds: '{n} s',
  firstTry: '✓ første gang',
  mistake: '{n} fejl',
  mistakes: '{n} fejl',
  mistakesTotal: 'Fejl i alt: {n}',
  noMistakes: 'Ikke en eneste fejl!',
  compareFaster: 'Du var {time} hurtigere end sidste gang! 🚀',
  compareSlower: 'Sidste gang var du {time} hurtigere. Bliv ved med at øve, så kan du det snart!',
  compareSame: 'Lige så hurtig som sidste gang!',
  fewerMistake: '{n} fejl færre end sidste gang!',
  fewerMistakes: '{n} fejl færre end sidste gang!',
  languageLabel: 'Sprog',
  themeLabel: 'Farver',
  themeOriginal: 'Original',
  themeIce: 'Ispalads',
  themeAloha: 'Aloha',
  themeOcean: 'Havrejsen',
  themeToys: 'Legetøjskassen',
  themeSwamp: 'Mosen',
  themeMarigold: 'Morgenfruenat',
  themeStarship: 'Rumskib',
}

const messages: Record<Lang, Messages> = { en, de, da }

function isLang(value: unknown): value is Lang {
  return LANGUAGES.some((l) => l.code === value)
}

export function detectLanguage(preferred: readonly string[]): Lang {
  for (const tag of preferred) {
    const primary = tag.split('-')[0].toLowerCase()
    if (isLang(primary)) return primary
  }
  return 'en'
}

export function getLanguage(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isLang(saved)) return saved
  } catch {
    // storage unavailable (e.g. blocked): fall back to detection
  }
  return detectLanguage(navigator.languages ?? [])
}

export function setLanguage(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // storage unavailable: the choice just won't persist
  }
  document.documentElement.lang = lang
}

export function t(key: MessageKey, params?: Record<string, string | number>): string {
  const text = messages[getLanguage()][key]
  if (!params) return text
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  )
}
