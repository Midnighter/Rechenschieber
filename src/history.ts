import type { Op, Settings } from './generator'

// What we keep of a finished round: just enough to compare it with a later one.
export interface Round {
  name: string
  settings: Settings
  ms: number
  wrong: number
  at: number
}

export interface Comparison {
  kind: 'faster' | 'slower' | 'same'
  // Whole-second difference, computed from the rounded totals (as formatTime shows them).
  seconds: number
  // How many fewer mistakes this round had; 0 when it had the same or more.
  fewerMistakes: number
}

const STORAGE_KEY = 'rechenschieber.history'
export const MAX_ROUNDS = 200

export function makeRound(
  name: string,
  settings: Settings,
  results: { ms: number; wrongAttempts: number }[],
  at: number,
): Round {
  return {
    name: name.trim(),
    settings: { min: settings.min, max: settings.max, ops: [...settings.ops], count: settings.count },
    ms: results.reduce((sum, r) => sum + r.ms, 0),
    wrong: results.reduce((sum, r) => sum + r.wrongAttempts, 0),
    at,
  }
}

function sameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

export function sameSettings(a: Settings, b: Settings): boolean {
  if (a.min !== b.min || a.max !== b.max || a.count !== b.count) return false
  const opsA = new Set(a.ops)
  const opsB = new Set(b.ops)
  return opsA.size === opsB.size && [...opsA].every((op) => opsB.has(op))
}

// The most recent round in `history` by the same name and with the same settings as `round`.
export function findPrevious(history: Round[], round: Round): Round | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const candidate = history[i]
    if (sameName(candidate.name, round.name) && sameSettings(candidate.settings, round.settings)) {
      return candidate
    }
  }
  return null
}

// Appends `round` and drops the oldest rounds beyond MAX_ROUNDS.
export function addRound(history: Round[], round: Round): Round[] {
  return [...history, round].slice(-MAX_ROUNDS)
}

export function compareRounds(current: Round, previous: Round): Comparison {
  const diff = Math.round(previous.ms / 1000) - Math.round(current.ms / 1000)
  return {
    kind: diff > 0 ? 'faster' : diff < 0 ? 'slower' : 'same',
    seconds: Math.abs(diff),
    fewerMistakes: Math.max(0, previous.wrong - current.wrong),
  }
}

function isOp(value: unknown): value is Op {
  return value === '+' || value === '-'
}

function isNonNegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function isRound(value: unknown): value is Round {
  if (typeof value !== 'object' || value === null) return false
  const round = value as Record<string, unknown>
  const settings = round.settings as Record<string, unknown> | null | undefined
  return (
    typeof round.name === 'string' &&
    isNonNegative(round.ms) &&
    isNonNegative(round.wrong) &&
    isNonNegative(round.at) &&
    typeof settings === 'object' &&
    settings !== null &&
    isNonNegative(settings.min) &&
    isNonNegative(settings.max) &&
    isNonNegative(settings.count) &&
    Array.isArray(settings.ops) &&
    settings.ops.length > 0 &&
    settings.ops.every(isOp)
  )
}

// Reads stored JSON. Anything that is not a list of valid rounds is dropped, never thrown.
export function parseHistory(raw: string | null): Round[] {
  if (raw === null) return []
  try {
    const data: unknown = JSON.parse(raw)
    return Array.isArray(data) ? data.filter(isRound).slice(-MAX_ROUNDS) : []
  } catch {
    return []
  }
}

// Saves a finished round and returns the earlier round it should be compared with, if any.
// The game keeps working without storage; it just has nothing to compare with.
export function recordRound(round: Round): Round | null {
  let history: Round[] = []
  try {
    history = parseHistory(localStorage.getItem(STORAGE_KEY))
  } catch {
    // storage unavailable: start from an empty history
  }
  const previous = findPrevious(history, round)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(addRound(history, round)))
  } catch {
    // storage unavailable or full: this round just won't be remembered
  }
  return previous
}
