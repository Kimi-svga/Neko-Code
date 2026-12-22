import { afterEach, describe, expect, it, vi } from 'vitest'

import { apiFetch } from './api'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('apiFetch', () => {
  it('dispatches unauthorized event on 401', async () => {
    const listener = vi.fn()
    window.addEventListener('neko:unauthorized', listener)

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        return {
          ok: false,
          status: 401,
          json: async () => ({}),
        } as Response
      }),
    )

    await expect(apiFetch('/api/test')).rejects.toThrow('Request failed with status 401')
    expect(listener).toHaveBeenCalledTimes(1)

    window.removeEventListener('neko:unauthorized', listener)
  })
})
