import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./supabase', () => ({ supabase: null }))

const { pinApi } = await import('./pin')

describe('demo pinApi', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('sets, verifies, and updates the parent PIN', async () => {
    expect(await pinApi.hasPin()).toBe(false)
    expect(await pinApi.verify('1234')).toBe('wrong')

    expect(await pinApi.set('1234')).toBe('ok')
    expect(await pinApi.hasPin()).toBe(true)
    expect(await pinApi.verify('1234')).toBe('ok')
    expect(await pinApi.verify('9999')).toBe('wrong')

    // Changing with a wrong current PIN fails without overwriting
    expect(await pinApi.set('5678', '0000')).toBe('wrong')
    expect(await pinApi.verify('1234')).toBe('ok')

    // Changing with the matching current PIN succeeds
    expect(await pinApi.set('5678', '1234')).toBe('ok')
    expect(await pinApi.verify('5678')).toBe('ok')
    expect(await pinApi.verify('1234')).toBe('wrong')
  })
})
