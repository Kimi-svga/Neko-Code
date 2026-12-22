import { describe, expect, it } from 'vitest'

import { countMatches, replaceAllOccurrences, replaceFirstOccurrence } from './find'

describe('find helpers', () => {
  it('counts case-sensitive matches', () => {
    expect(countMatches('a a A', 'a')).toBe(2)
    expect(countMatches('abc', '')).toBe(0)
  })

  it('replaces first and all occurrences', () => {
    expect(replaceFirstOccurrence('a a', 'a', 'b')).toBe('b a')
    expect(replaceAllOccurrences('a a', 'a', 'b')).toBe('b b')
    expect(replaceAllOccurrences('abc', '', 'x')).toBe('abc')
  })
})
