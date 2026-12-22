import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App'

const authMe = {
  authenticated: true,
  user: { login: 'octocat', name: 'Octo Cat', avatar: null },
  meta: { author: 'Kimi-svga', telegram: 'https://t.me/P4Devl' },
}

const githubUser = {
  login: 'octocat',
  name: 'Octo Cat',
  avatar_url: '',
  public_repos: 12,
  public_gists: 3,
  followers: 248,
  following: 7,
  html_url: 'https://github.com/octocat',
  bio: 'Mobile developer',
  blog: 'https://example.com',
  location: 'Moscow',
  company: 'Neko',
  twitter_username: 'octocat',
  created_at: '2020-01-01T00:00:00Z',
}

const repos = [
  {
    id: 1,
    name: 'Neko-Code',
    full_name: 'octocat/Neko-Code',
    owner: { login: 'octocat' },
    default_branch: 'main',
    updated_at: '2026-12-22T04:00:00Z',
    html_url: 'https://github.com/octocat/Neko-Code',
    description: 'Mobile coding cockpit',
    language: 'TypeScript',
    stargazers_count: 42,
  },
]

const commits = [
  {
    sha: 'a1b2c3d1234',
    commit: {
      message: 'feat: real data',
      author: { date: '2026-12-22T04:00:00Z' },
    },
    html_url: 'https://github.com/octocat/Neko-Code/commit/a1b2c3d1234',
  },
]

const pulls = [
  {
    id: 1,
    number: 2,
    title: 'Real PR',
    state: 'open',
    html_url: 'https://github.com/octocat/Neko-Code/pull/2',
  },
]

const issues = [
  {
    id: 2,
    number: 4,
    title: 'Real issue',
    state: 'open',
    html_url: 'https://github.com/octocat/Neko-Code/issues/4',
  },
]

function mockApi(authenticated = true) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
      typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    let body: unknown

    if (url === '/auth/me') {
      body = authenticated ? authMe : { authenticated: false }
    } else if (url === '/auth/logout' && init?.method === 'POST') {
      body = { ok: true }
    } else if (!authenticated) {
      throw new Error(`Unexpected request: ${url}`)
    } else if (url === '/api/github/user') {
      body = githubUser
    } else if (url === '/api/github/repos') {
      body = repos
    } else if (url.includes('/commits')) {
      body = commits
    } else if (url.includes('/pulls')) {
      body = pulls
    } else if (url.includes('/issues')) {
      body = issues
    } else {
      throw new Error(`Unexpected request: ${url}`)
    }

    return {
      ok: true,
      status: 200,
      json: async () => body,
    } as Response
  })

  vi.stubGlobal('fetch', fetchMock)
}

beforeEach(() => {
  mockApi()
  localStorage.clear()
  document.documentElement.dataset.theme = 'mocha'
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('renders real GitHub data', async () => {
    render(<App />)

    expect(screen.getByText('NekoDev')).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('data-theme', 'neko')
    expect(
      screen.getByPlaceholderText('commit, push, review, terminal...'),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: 'feat: real data' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Быстрые действия')).toBeInTheDocument()
    expect(screen.getByText('Последние коммиты')).toBeInTheDocument()
    expect(screen.getByText('PR 1')).toBeInTheDocument()
    expect(screen.getByText('Issues: 1')).toBeInTheDocument()
  })

  it('switches between dashboard and profile with real user data', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findByRole('heading', { name: 'feat: real data' })
    await user.click(screen.getByRole('button', { name: 'Профиль' }))

    expect(screen.getByRole('heading', { name: 'Профиль' })).toBeInTheDocument()
    expect((await screen.findAllByText('@octocat')).length).toBeGreaterThan(0)
    expect(screen.getByText('248')).toBeInTheDocument()
    expect(screen.getByText('Mobile developer')).toBeInTheDocument()
    expect(screen.getByText('Moscow')).toBeInTheDocument()
    expect(screen.getByText('TypeScript')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Дашборд' }))

    expect(
      await screen.findByRole('heading', { name: 'feat: real data' }),
    ).toBeInTheDocument()
  })

  it('toggles sounds and changes themes', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findByRole('heading', { name: 'feat: real data' })
    await user.click(screen.getByRole('button', { name: 'Профиль' }))

    const sounds = await screen.findByRole('switch', { name: 'Neko sounds' })
    expect(sounds).toHaveAttribute('aria-checked', 'false')

    await user.click(sounds)
    expect(sounds).toHaveAttribute('aria-checked', 'true')

    const themeSelect = screen.getByRole('combobox', { name: 'Тема' })
    await user.selectOptions(themeSelect, 'latte')
    expect(document.documentElement).toHaveAttribute('data-theme', 'latte')

    await user.selectOptions(themeSelect, 'tokyo-night')
    expect(document.documentElement).toHaveAttribute('data-theme', 'tokyo-night')
    expect(localStorage.getItem('neko-theme')).toBe('tokyo-night')
  })

  it('hides a dashboard card', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findByRole('heading', { name: 'feat: real data' })
    await user.click(screen.getByRole('button', { name: 'Скрыть PR' }))

    expect(screen.queryByText('открытые')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Показать скрытые карточки/ }))

    expect(await screen.findByText('открытые')).toBeInTheDocument()
    expect(localStorage.getItem('neko-hidden-cards')).toBe('[]')
  })

  it('fills the command line from a quick action', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(await screen.findByRole('button', { name: 'Push' }))

    expect(screen.getByLabelText('Командная строка')).toHaveValue('Push ')
  })

  it('provides GitHub OAuth login links when logged out', async () => {
    mockApi(false)
    const user = userEvent.setup()
    render(<App />)

    const dashboardLinks = await screen.findAllByRole('link', { name: 'Войти с GitHub' })
    expect(dashboardLinks[0]).toHaveAttribute('href', '/auth/github')

    await user.click(screen.getByRole('button', { name: 'Профиль' }))

    const profileLinks = await screen.findAllByRole('link', { name: 'Войти с GitHub' })
    expect(profileLinks[0]).toHaveAttribute('href', '/auth/github')
  })

  it('logs out and shows the login panel', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findByRole('heading', { name: 'feat: real data' })
    await user.click(screen.getByRole('button', { name: 'Профиль' }))
    await user.click(await screen.findByRole('button', { name: 'Выйти' }))

    expect(
      await screen.findByRole('heading', { name: 'Войди через GitHub' }),
    ).toBeInTheDocument()
  })

  it('opens command palette and selects a command', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findByRole('heading', { name: 'feat: real data' })
    await user.click(screen.getByLabelText('Командная строка'))

    expect(await screen.findByText('Commands')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'push' }))

    expect(screen.getByLabelText('Командная строка')).toHaveValue('push ')
  })
})
