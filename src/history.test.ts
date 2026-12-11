import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Settings } from './generator'
import {
  MAX_ROUNDS,
  addRound,
  compareRounds,
  findPrevious,
  makeRound,
  parseHistory,
  recordRound,
  sameSettings,
  type Round,
} from './history'

const settings: Settings = { min: 1, max: 20, ops: ['+', '-'], count: 10 }

function round(overrides: Partial<Round> = {}): Round {
  return { name: 'Mia', settings, ms: 60000, wrong: 0, at: 1, ...overrides }
}

function stubStorage(initial: string | null = null) {
  const store = { value: initial }
  vi.stubGlobal('localStorage', {
    getItem: () => store.value,
    setItem: (_key: string, value: string) => {
      store.value = value
    },
  })
  return store
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('sameSettings', () => {
  it('ignores the order of the operations', () => {
    expect(sameSettings(settings, { ...settings, ops: ['-', '+'] })).toBe(true)
  })

  it('tells apart range, count and operations', () => {
    expect(sameSettings(settings, { ...settings, min: 0 })).toBe(false)
    expect(sameSettings(settings, { ...settings, max: 21 })).toBe(false)
    expect(sameSettings(settings, { ...settings, count: 11 })).toBe(false)
    expect(sameSettings(settings, { ...settings, ops: ['+'] })).toBe(false)
    expect(sameSettings({ ...settings, ops: ['+'] }, { ...settings, ops: ['-'] })).toBe(false)
  })
})

describe('findPrevious', () => {
  it('returns the most recent earlier round with the same name and settings', () => {
    const history = [round({ ms: 1000 }), round({ ms: 2000 }), round({ ms: 3000, name: 'Leo' })]
    expect(findPrevious(history, round())?.ms).toBe(2000)
  })

  it('ignores case and surrounding spaces in the name', () => {
    expect(findPrevious([round({ name: 'mia' })], round({ name: '  MIA ' }))).not.toBeNull()
  })

  it('matches when the operations were chosen in another order', () => {
    const earlier = round({ settings: { ...settings, ops: ['-', '+'] } })
    expect(findPrevious([earlier], round())).toBe(earlier)
  })

  it('skips rounds with other settings or another name', () => {
    const history = [round({ ms: 1 }), round({ settings: { ...settings, max: 30 } }), round({ name: 'Leo' })]
    expect(findPrevious(history, round())?.ms).toBe(1)
    expect(findPrevious([history[1], history[2]], round())).toBeNull()
  })

  it('returns null for an empty history', () => {
    expect(findPrevious([], round())).toBeNull()
  })
})

describe('compareRounds', () => {
  it('reports faster, slower and the same, in whole seconds', () => {
    expect(compareRounds(round({ ms: 40000 }), round({ ms: 60000 }))).toMatchObject({ kind: 'faster', seconds: 20 })
    expect(compareRounds(round({ ms: 72000 }), round({ ms: 60000 }))).toMatchObject({ kind: 'slower', seconds: 12 })
    expect(compareRounds(round({ ms: 60000 }), round({ ms: 60000 }))).toMatchObject({ kind: 'same', seconds: 0 })
  })

  it('compares the rounded seconds that the player sees', () => {
    // 60.4 s and 59.6 s both show as 60 seconds, even though they are 800 ms apart.
    expect(compareRounds(round({ ms: 59600 }), round({ ms: 60400 })).kind).toBe('same')
    // 60.4 s (60) against 60.6 s (61) is one second slower despite a 200 ms gap.
    expect(compareRounds(round({ ms: 60600 }), round({ ms: 60400 }))).toMatchObject({ kind: 'slower', seconds: 1 })
  })

  it('counts fewer mistakes only when the number went down', () => {
    expect(compareRounds(round({ wrong: 1 }), round({ wrong: 4 })).fewerMistakes).toBe(3)
    expect(compareRounds(round({ wrong: 4 }), round({ wrong: 1 })).fewerMistakes).toBe(0)
    expect(compareRounds(round({ wrong: 2 }), round({ wrong: 2 })).fewerMistakes).toBe(0)
  })
})

describe('addRound', () => {
  it('keeps at most 200 rounds and drops the oldest', () => {
    let history: Round[] = []
    for (let i = 0; i < MAX_ROUNDS + 5; i++) history = addRound(history, round({ at: i }))
    expect(history).toHaveLength(MAX_ROUNDS)
    expect(history[0].at).toBe(5)
    expect(history[MAX_ROUNDS - 1].at).toBe(MAX_ROUNDS + 4)
  })
})

describe('makeRound', () => {
  it('sums time and wrong attempts and trims the name', () => {
    const results = [
      { ms: 1500, wrongAttempts: 1 },
      { ms: 2500, wrongAttempts: 2 },
    ]
    expect(makeRound('  Mia ', settings, results, 7)).toEqual({ name: 'Mia', settings, ms: 4000, wrong: 3, at: 7 })
  })
})

describe('parseHistory', () => {
  it('reads back what was saved', () => {
    const history = [round(), round({ at: 2 })]
    expect(parseHistory(JSON.stringify(history))).toEqual(history)
  })

  it('returns an empty history for missing, broken or non-list data', () => {
    expect(parseHistory(null)).toEqual([])
    expect(parseHistory('{not json')).toEqual([])
    expect(parseHistory('{"a":1}')).toEqual([])
    expect(parseHistory('"text"')).toEqual([])
    expect(parseHistory('null')).toEqual([])
  })

  it('drops invalid entries and keeps the valid ones', () => {
    const bad = [
      null,
      42,
      { ...round(), name: 5 },
      { ...round(), ms: -1 },
      { ...round(), wrong: 'x' },
      { ...round(), settings: null },
      { ...round(), settings: { ...settings, ops: ['*'] } },
      { ...round(), settings: { ...settings, ops: [] } },
      { ...round(), settings: { ...settings, count: null } },
    ]
    expect(parseHistory(JSON.stringify([bad[0], round({ at: 9 }), ...bad.slice(1)]))).toEqual([round({ at: 9 })])
  })

  it('caps an oversized stored list at 200 newest rounds', () => {
    const many = Array.from({ length: MAX_ROUNDS + 3 }, (_, i) => round({ at: i }))
    const parsed = parseHistory(JSON.stringify(many))
    expect(parsed).toHaveLength(MAX_ROUNDS)
    expect(parsed[0].at).toBe(3)
  })
})

describe('recordRound', () => {
  it('finds the earlier round only after it was saved, and not itself', () => {
    stubStorage()
    expect(recordRound(round({ ms: 60000 }))).toBeNull()
    expect(recordRound(round({ ms: 40000, at: 2 }))?.ms).toBe(60000)
    expect(recordRound(round({ ms: 50000, at: 3 }))?.ms).toBe(40000)
  })

  it('stores the rounds under rechenschieber.history', () => {
    const store = stubStorage()
    recordRound(round())
    expect(parseHistory(store.value)).toEqual([round()])
  })

  it('works with corrupt stored data and replaces it', () => {
    const store = stubStorage('}{ corrupt')
    expect(recordRound(round())).toBeNull()
    expect(parseHistory(store.value)).toEqual([round()])
  })

  it('works when storage throws', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
    })
    expect(recordRound(round())).toBeNull()
  })

  it('works when there is no storage at all', () => {
    expect(recordRound(round())).toBeNull()
  })
})
