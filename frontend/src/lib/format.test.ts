import { describe, expect, it } from 'vitest'

import { formatDate } from './format'

describe('formatDate', () => {
  it('returns an empty string for missing or invalid values', () => {
    expect(formatDate(null)).toBe('')
    expect(formatDate('not-a-date')).toBe('')
  })

  it('formats a valid date', () => {
    expect(formatDate('2020-01-01T00:00:00Z')).not.toBe('')
  })
})
