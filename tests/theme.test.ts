import { describe, expect, it } from 'vitest'
import { resolveIsDark } from '../src/utils/theme'

describe('resolveIsDark', () => {
  it('forces dark / light', () => {
    expect(resolveIsDark('dark', false)).toBe(true)
    expect(resolveIsDark('light', true)).toBe(false)
  })

  it('follows system preference for auto', () => {
    expect(resolveIsDark('auto', true)).toBe(true)
    expect(resolveIsDark('auto', false)).toBe(false)
  })
})
