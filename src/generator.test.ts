import { describe, expect, it } from 'vitest'
import { canGenerate, generateRound, nextProblem } from './generator'
import type { Op, Problem, Settings } from './generator'

function mulberry32(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const key = (p: { a: number; op: Op; b: number }) => `${p.a}${p.op}${p.b}`
const same = (p: Problem, q: Problem) => p.a === q.a && p.b === q.b && p.op === q.op

// Independent brute-force version of the rules, used as the oracle.
function bruteValid(min: number, max: number, op: Op, a: number, b: number): boolean {
  const answer = op === '+' ? a + b : a - b
  if (a < min || a > max || b < min || b > max) return false
  if (answer < 0) return false
  if (op === '-' && answer === 0) return true
  return answer >= min && answer <= max
}

function allValid(s: Settings): Problem[] {
  const out: Problem[] = []
  for (const op of s.ops)
    for (let a = s.min; a <= s.max; a++)
      for (let b = s.min; b <= s.max; b++)
        if (bruteValid(s.min, s.max, op, a, b))
          out.push({ a, b, op, answer: op === '+' ? a + b : a - b, swapped: false })
  return out
}

// The swap of the previous problem, written from the rules (not from the generator).
function isSwapOf(next: Problem, prev: Problem): boolean {
  if (next.op !== prev.op) return false
  if (prev.op === '+') return next.a === prev.b && next.b === prev.a
  return next.a === prev.a && next.b === prev.answer && next.answer === prev.b
}

// Could `prev` have been swapped? Derived from the rules via the oracle.
function swappable(prev: Problem, s: Settings): boolean {
  const [a, b] = prev.op === '+' ? [prev.b, prev.a] : [prev.a, prev.answer]
  const differs = prev.op === '+' ? prev.a !== prev.b : prev.b !== prev.answer
  return differs && bruteValid(s.min, s.max, prev.op, a, b)
}

const settingsList: [string, Settings][] = [
  ['1-20 add', { min: 1, max: 20, ops: ['+'], count: 40 }],
  ['1-20 add+sub', { min: 1, max: 20, ops: ['+', '-'], count: 40 }],
  ['0-10 sub', { min: 0, max: 10, ops: ['-'], count: 40 }],
  ['5-6 sub', { min: 5, max: 6, ops: ['-'], count: 40 }],
  ['0-0 add', { min: 0, max: 0, ops: ['+'], count: 40 }],
  ['0-0 add+sub', { min: 0, max: 0, ops: ['+', '-'], count: 40 }],
]

describe('generateRound invariants', () => {
  for (const [name, s] of settingsList) {
    it(`holds for ${name}`, () => {
      const rng = mulberry32(12345)
      const onlyOneProblem = allValid(s).length === 1
      for (let r = 0; r < 300; r++) {
        const round = generateRound(s, rng)
        expect(round).toHaveLength(s.count)
        round.forEach((p, i) => {
          expect(s.ops).toContain(p.op)
          expect(bruteValid(s.min, s.max, p.op, p.a, p.b)).toBe(true)
          expect(p.answer).toBe(p.op === '+' ? p.a + p.b : p.a - p.b)
          expect(p.answer).toBeGreaterThanOrEqual(0)
          if (i === 0) {
            expect(p.swapped).toBe(false)
            return
          }
          const prev = round[i - 1]
          if (p.swapped) {
            expect(prev.swapped).toBe(false)
            expect(isSwapOf(p, prev)).toBe(true)
            expect(same(p, prev)).toBe(false)
          } else if (!onlyOneProblem) {
            expect(same(p, prev)).toBe(false)
          }
        })
      }
    })
  }

  it('0-0 with add only repeats the single problem', () => {
    const round = generateRound({ min: 0, max: 0, ops: ['+'], count: 5 }, mulberry32(1))
    for (const p of round) expect(p).toEqual({ a: 0, b: 0, op: '+', answer: 0, swapped: false })
  })

  it('0-0 with add+sub alternates between the two problems', () => {
    const round = generateRound({ min: 0, max: 0, ops: ['+', '-'], count: 10 }, mulberry32(1))
    round.forEach((p, i) => i > 0 && expect(p.op).not.toBe(round[i - 1].op))
  })

  it('allows a subtraction answer of 0 below min, and nothing else below min', () => {
    const s: Settings = { min: 5, max: 6, ops: ['-'], count: 1 }
    const seen = new Set<string>()
    const rng = mulberry32(7)
    for (let i = 0; i < 200; i++) seen.add(key(nextProblem(s, null, rng)))
    expect([...seen].sort()).toEqual(['5-5', '6-6']) // 6-5=1 is below min and not 0
  })
})

describe('swaps', () => {
  it('5-6 sub never swaps: 5-5=0 has no partner fact in range', () => {
    const s: Settings = { min: 5, max: 6, ops: ['-'], count: 50 }
    const rng = mulberry32(3)
    let p: Problem | null = null
    for (let i = 0; i < 500; i++) {
      p = nextProblem(s, p, rng)
      expect(p.swapped).toBe(false)
    }
  })

  it('1-20 sub: a problem with answer 0 is never followed by a swap', () => {
    const s: Settings = { min: 1, max: 20, ops: ['-'], count: 50 }
    const rng = mulberry32(4)
    let p: Problem | null = null
    for (let i = 0; i < 5000; i++) {
      const next: Problem = nextProblem(s, p, rng)
      if (p && p.answer === 0) expect(next.swapped).toBe(false)
      p = next
    }
  })

  it('1-20 add: close to half of swappable problems are followed by a swap', () => {
    const s: Settings = { min: 1, max: 20, ops: ['+'], count: 50 }
    const rng = mulberry32(2024)
    let prev: Problem | null = null
    let eligible = 0
    let swaps = 0
    for (let i = 0; i < 40000; i++) {
      const p: Problem = nextProblem(s, prev, rng)
      if (prev && !prev.swapped && swappable(prev, s)) {
        eligible++
        if (p.swapped) swaps++
      }
      prev = p
    }
    expect(eligible).toBeGreaterThan(10000)
    expect(swaps / eligible).toBeGreaterThan(0.47)
    expect(swaps / eligible).toBeLessThan(0.53)
  })

  it('0-10 sub: swap rate among swappable problems is also close to half', () => {
    const s: Settings = { min: 0, max: 10, ops: ['-'], count: 50 }
    const rng = mulberry32(99)
    let prev: Problem | null = null
    let eligible = 0
    let swaps = 0
    for (let i = 0; i < 40000; i++) {
      const p: Problem = nextProblem(s, prev, rng)
      if (prev && !prev.swapped && swappable(prev, s)) {
        eligible++
        if (p.swapped) swaps++
      }
      prev = p
    }
    expect(swaps / eligible).toBeGreaterThan(0.47)
    expect(swaps / eligible).toBeLessThan(0.53)
  })

  it('nextProblem swaps exactly when rng < 0.5 and the problem is swappable', () => {
    const s: Settings = { min: 1, max: 20, ops: ['+', '-'], count: 1 }
    const cur: Problem = { a: 13, b: 5, op: '-', answer: 8, swapped: false }
    const lo = nextProblem(s, cur, () => 0.1)
    expect(lo).toEqual({ a: 13, b: 8, op: '-', answer: 5, swapped: true })
    expect(nextProblem(s, cur, () => 0.9).swapped).toBe(false)
    const add: Problem = { a: 3, b: 4, op: '+', answer: 7, swapped: false }
    expect(nextProblem(s, add, () => 0.1)).toEqual({ a: 4, b: 3, op: '+', answer: 7, swapped: true })
    // a swap is never swapped back
    expect(nextProblem(s, lo, () => 0.1).swapped).toBe(false)
    // a = b has no distinct swap
    const dbl: Problem = { a: 6, b: 6, op: '+', answer: 12, swapped: false }
    expect(nextProblem(s, dbl, () => 0.1).swapped).toBe(false)
  })
})

describe('fresh problems', () => {
  const coverage: [string, Settings][] = [
    ['1-20 add+sub', { min: 1, max: 20, ops: ['+', '-'], count: 1 }],
    ['0-10 sub', { min: 0, max: 10, ops: ['-'], count: 1 }],
    ['5-20 add+sub', { min: 5, max: 20, ops: ['+', '-'], count: 1 }],
    ['5-6 sub', { min: 5, max: 6, ops: ['-'], count: 1 }],
  ]
  for (const [name, s] of coverage) {
    it(`produces exactly the valid problems for ${name}`, () => {
      const rng = mulberry32(5)
      const seen = new Set<string>()
      for (let i = 0; i < 60000; i++) seen.add(key(nextProblem(s, null, rng)))
      expect([...seen].sort()).toEqual(allValid(s).map(key).sort())
    })
  }

  it('picks the op uniformly, then a problem uniformly within that op', () => {
    // 5-20: 66 addition problems and 82 subtraction problems (16 with answer 0 + 66 with answer >= 5).
    const s: Settings = { min: 5, max: 20, ops: ['+', '-'], count: 1 }
    expect(allValid({ ...s, ops: ['+'] })).toHaveLength(66)
    expect(allValid({ ...s, ops: ['-'] })).toHaveLength(82)
    const rng = mulberry32(8)
    const n = 40000
    const counts = new Map<string, number>()
    let adds = 0
    for (let i = 0; i < n; i++) {
      const p = nextProblem(s, null, rng)
      if (p.op === '+') adds++
      counts.set(key(p), (counts.get(key(p)) ?? 0) + 1)
    }
    expect(adds / n).toBeGreaterThan(0.48) // uniform over problems would give 66/148 = 0.446
    expect(adds / n).toBeLessThan(0.52)
    // within subtraction each problem is equally likely: expected n/2/82 ≈ 244
    for (const p of allValid({ ...s, ops: ['-'] })) {
      const c = counts.get(key(p)) ?? 0
      expect(c).toBeGreaterThan(150)
      expect(c).toBeLessThan(340)
    }
  })

  it('never repeats the current problem even with an adversarial rng', () => {
    const s: Settings = { min: 5, max: 6, ops: ['-'], count: 1 }
    const cur: Problem = { a: 5, b: 5, op: '-', answer: 0, swapped: false }
    for (const r of [0, 0.25, 0.5, 0.75, 0.999999]) {
      expect(key(nextProblem(s, cur, () => r))).toBe('6-6')
    }
  })

  it('skips an op whose only problem is the current one', () => {
    const s: Settings = { min: 0, max: 0, ops: ['+', '-'], count: 1 }
    const cur: Problem = { a: 0, b: 0, op: '+', answer: 0, swapped: false }
    for (const r of [0, 0.5, 0.999]) expect(nextProblem(s, cur, () => r).op).toBe('-')
  })
})

describe('canGenerate', () => {
  it('is false for 5-6 addition (5+5 = 10 > 6) and true for 5-6 subtraction', () => {
    expect(canGenerate({ min: 5, max: 6, ops: ['+'], count: 5 })).toBe(false)
    expect(canGenerate({ min: 5, max: 6, ops: ['-'], count: 5 })).toBe(true)
    expect(canGenerate({ min: 5, max: 6, ops: ['+', '-'], count: 5 })).toBe(true)
  })

  it('is false without ops or with min > max, true for 0-0', () => {
    expect(canGenerate({ min: 1, max: 20, ops: [], count: 5 })).toBe(false)
    expect(canGenerate({ min: 9, max: 3, ops: ['+', '-'], count: 5 })).toBe(false)
    expect(canGenerate({ min: 0, max: 0, ops: ['+'], count: 5 })).toBe(true)
  })

  it('nextProblem and generateRound throw when nothing can be generated', () => {
    const s: Settings = { min: 5, max: 6, ops: ['+'], count: 5 }
    expect(() => nextProblem(s, null)).toThrow(Error)
    expect(() => generateRound(s)).toThrow(Error)
  })

  it('handles the 1000 cap quickly', () => {
    const s: Settings = { min: 0, max: 1000, ops: ['+', '-'], count: 20 }
    const start = Date.now()
    const round = generateRound(s)
    expect(round).toHaveLength(20)
    expect(Date.now() - start).toBeLessThan(1000)
  })
})
