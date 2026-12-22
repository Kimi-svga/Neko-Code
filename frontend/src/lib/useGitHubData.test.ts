import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useGitHubData } from './useGitHubData'

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useGitHubData', () => {
  it('logs out when an API request returns 401', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

      if (url === '/auth/me') {
        return jsonResponse({ authenticated: true, user: { login: 'octocat' } })
      }
      if (url === '/api/github/user') {
        return jsonResponse({ detail: 'Not authenticated' }, 401)
      }
      if (url === '/api/github/repos') {
        return jsonResponse([])
      }
      if (url === '/auth/logout' && init?.method === 'POST') {
        return jsonResponse({ ok: true })
      }

      throw new Error(`Unexpected request: ${url}`)
    })

    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useGitHubData())

    await waitFor(() => expect(result.current.auth?.authenticated).toBe(false))
    expect(fetchMock).toHaveBeenCalledWith('/auth/logout', expect.objectContaining({ method: 'POST' }))
  })
})
