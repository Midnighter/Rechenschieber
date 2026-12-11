export type Op = '+' | '-'
export interface Problem {
  a: number
  b: number
  op: Op
  answer: number
  swapped: boolean
}
export interface Settings {
  min: number
  max: number
  ops: Op[]
  count: number
}

type Rng = () => number

function make(a: number, b: number, op: Op, swapped = false): Problem {
  return { a, b, op, answer: op === '+' ? a + b : a - b, swapped }
}

function inRange(n: number, min: number, max: number): boolean {
  return n >= min && n <= max
}

// Valid: a, b and the answer lie in [min, max]. Subtraction needs a >= b, and its answer may be 0.
function isValid(min: number, max: number, op: Op, a: number, b: number): boolean {
  if (!inRange(a, min, max) || !inRange(b, min, max)) return false
  if (op === '+') return inRange(a + b, min, max)
  const c = a - b
  return c >= 0 && (c === 0 || inRange(c, min, max))
}

// The valid problems with a given `a` form one interval of `b` values, plus (for subtraction with
// min > 0) the extra point b = a whose answer 0 lies below min. Rows keep everything O(max - min).
interface Row {
  lo: number
  hi: number
  extra: boolean
}

function row(min: number, max: number, op: Op, a: number): Row {
  if (op === '+') return { lo: Math.max(min, min - a), hi: Math.min(max, max - a), extra: false }
  return { lo: Math.max(min, a - max), hi: Math.min(max, a - Math.max(min, 0)), extra: min > 0 }
}

function intervalSize(r: Row): number {
  return Math.max(0, r.hi - r.lo + 1)
}

function rowSize(r: Row): number {
  return intervalSize(r) + (r.extra ? 1 : 0)
}

function countOp(min: number, max: number, op: Op): number {
  let n = 0
  for (let a = min; a <= max; a++) n += rowSize(row(min, max, op, a))
  return n
}

// The k-th valid problem of an op, ordered by a, then b.
function nthOp(min: number, max: number, op: Op, k: number): Problem {
  for (let a = min; a <= max; a++) {
    const r = row(min, max, op, a)
    const size = rowSize(r)
    if (k < size) return make(a, k < intervalSize(r) ? r.lo + k : a, op)
    k -= size
  }
  throw new Error('index out of range')
}

// Position of a valid problem in the order used by nthOp.
function indexOfOp(min: number, max: number, p: Problem): number {
  let index = 0
  for (let a = min; a < p.a; a++) index += rowSize(row(min, max, p.op, a))
  const r = row(min, max, p.op, p.a)
  return index + (p.b >= r.lo && p.b <= r.hi ? p.b - r.lo : intervalSize(r))
}

function uniqueOps(settings: Settings): Op[] {
  return [...new Set(settings.ops)]
}

function pick(n: number, rng: Rng): number {
  return Math.min(n - 1, Math.floor(rng() * n))
}

function swapOf(p: Problem): Problem {
  // a + b = c  ->  b + a = c;   a - b = c  ->  a - c = b
  return p.op === '+' ? make(p.b, p.a, '+', true) : make(p.a, p.answer, '-', true)
}

function canSwap(settings: Settings, p: Problem): boolean {
  const { min, max } = settings
  if (!isValid(min, max, p.op, p.a, p.b)) return false
  const s = swapOf(p)
  return (s.a !== p.a || s.b !== p.b) && isValid(min, max, s.op, s.a, s.b)
}

export function canGenerate(settings: Settings): boolean {
  return uniqueOps(settings).some((op) => countOp(settings.min, settings.max, op) > 0)
}

function freshProblem(settings: Settings, current: Problem | null, rng: Rng): Problem {
  const { min, max } = settings
  const cur = current && isValid(min, max, current.op, current.a, current.b) ? current : null
  // Ops that still have a valid problem once the current one is excluded.
  const candidates = uniqueOps(settings)
    .map((op) => ({ op, n: countOp(min, max, op) - (cur?.op === op ? 1 : 0) }))
    .filter((c) => c.n > 0)
  if (candidates.length === 0) {
    // Only reachable when the current problem is the only valid one in total (canGenerate was checked).
    return make(cur!.a, cur!.b, cur!.op)
  }
  const { op, n } = candidates[pick(candidates.length, rng)]
  let k = pick(n, rng)
  if (cur?.op === op && k >= indexOfOp(min, max, cur)) k++
  return nthOp(min, max, op, k)
}

export function nextProblem(
  settings: Settings,
  current: Problem | null,
  rng: () => number = Math.random,
): Problem {
  if (!canGenerate(settings)) throw new Error('No valid problems for these settings')
  if (current && !current.swapped && canSwap(settings, current) && rng() < 0.5) {
    return swapOf(current)
  }
  return freshProblem(settings, current, rng)
}

export function generateRound(settings: Settings, rng: () => number = Math.random): Problem[] {
  if (!canGenerate(settings)) throw new Error('No valid problems for these settings')
  const round: Problem[] = []
  let current: Problem | null = null
  for (let i = 0; i < settings.count; i++) {
    current = nextProblem(settings, current, rng)
    round.push(current)
  }
  return round
}
