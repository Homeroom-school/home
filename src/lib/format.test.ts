import { afterEach, describe, expect, it, vi } from 'vitest'
import { addDays, cn, daysUntil, dueLabel, hostOf, safeUrl, toISODate } from './format'

describe('cn', () => {
  it('joins truthy class names and skips falsy values', () => {
    expect(cn('base', false, null, undefined, 'active')).toBe('base active')
  })
})

describe('safeUrl', () => {
  it('allows http and https URLs and trims surrounding whitespace', () => {
    expect(safeUrl('  https://www.khanacademy.org/math  ')).toBe('https://www.khanacademy.org/math')
    expect(safeUrl('http://localhost:5173/test')).toBe('http://localhost:5173/test')
  })

  it('rejects non-web schemes and malformed URLs', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull()
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBeNull()
    expect(safeUrl('vbscript:msgbox(1)')).toBeNull()
    expect(safeUrl('not a url')).toBeNull()
    expect(safeUrl('')).toBeNull()
  })
})

describe('hostOf', () => {
  it('strips leading www. from valid URLs and falls back on invalid input', () => {
    expect(hostOf('https://www.khanacademy.org/math')).toBe('khanacademy.org')
    expect(hostOf('https://scratch.mit.edu/projects')).toBe('scratch.mit.edu')
    expect(hostOf('not-a-url')).toBe('not-a-url')
  })
})

describe('date helpers', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('formats local calendar dates and offsets without mutating the input', () => {
    const start = new Date(2026, 11, 19) // Dec 19, 2026 local time
    const next = addDays(start, 3)

    expect(toISODate(start)).toBe('2026-12-19')
    expect(toISODate(next)).toBe('2026-12-22')
  })

  it('computes daysUntil and dueLabel relative to local today', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 19, 10, 30, 0)) // Dec 19, 2026 10:30 local

    expect(daysUntil('2026-12-19')).toBe(0)
    expect(daysUntil('2026-12-18')).toBe(-1)
    expect(daysUntil('2026-12-21')).toBe(2)

    expect(dueLabel(null)).toBeNull()
    expect(dueLabel('2026-12-19')).toEqual({ text: 'Due today', overdue: false })
    expect(dueLabel('2026-12-20')).toEqual({ text: 'Due tomorrow', overdue: false })
    expect(dueLabel('2026-12-18')).toEqual({ text: 'Due yesterday', overdue: true })
    expect(dueLabel('2026-12-16')).toEqual({ text: '3 days overdue', overdue: true })
  })
})
