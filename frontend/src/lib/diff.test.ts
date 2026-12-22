import { describe, expect, it } from 'vitest'

import { computeDiff } from './diff'

describe('computeDiff', () => {
  it('marks removed and added lines with context', () => {
    expect(computeDiff('a\nb\nc', 'a\nx\nc')).toEqual([
      { type: 'context', text: 'a' },
      { type: 'removed', text: 'b' },
      { type: 'added', text: 'x' },
      { type: 'context', text: 'c' },
    ])
  })

  it('returns context for identical content', () => {
    expect(computeDiff('a', 'a')).toEqual([{ type: 'context', text: 'a' }])
  })
})
