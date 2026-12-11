import { describe, expect, it } from 'vitest'
import { formatTime } from './done'

describe('formatTime', () => {
  it('formats minutes and zero-padded seconds', () => {
    expect(formatTime(0)).toBe('0:00')
    expect(formatTime(9000)).toBe('0:09')
    expect(formatTime(157000)).toBe('2:37')
  })

  it('rounds to the nearest second, with .5 rounding up', () => {
    expect(formatTime(499)).toBe('0:00')
    expect(formatTime(500)).toBe('0:01')
    expect(formatTime(1499)).toBe('0:01')
    expect(formatTime(1500)).toBe('0:02')
  })

  it('carries rounded-up seconds into the next minute', () => {
    expect(formatTime(59499)).toBe('0:59')
    expect(formatTime(59500)).toBe('1:00')
    expect(formatTime(59600)).toBe('1:00')
    expect(formatTime(119600)).toBe('2:00')
  })

  it('does not wrap minutes into hours', () => {
    expect(formatTime(3723000)).toBe('62:03')
  })
})
