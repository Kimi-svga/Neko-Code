import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import EditorPage from './EditorPage'

vi.mock('../lib/monaco', () => ({}))

vi.mock('@monaco-editor/react', () => ({
  default: ({
    value,
    onChange,
    options,
  }: {
    value: string
    onChange?: (value?: string) => void
    options?: { fontSize?: number }
  }) => (
    <textarea
      aria-label="Monaco editor"
      value={value}
      data-font-size={options?.fontSize}
      onChange={(event) => onChange?.(event.target.value)}
    />
  ),
}))

const repo = {
  id: 1,
  name: 'Neko-Code',
  full_name: 'octocat/Neko-Code',
  owner: { login: 'octocat' },
  default_branch: 'main',
  updated_at: '2026-12-22T04:00:00Z',
  html_url: 'https://github.com/octocat/Neko-Code',
}

const auth = {
  authenticated: true,
  user: { login: 'octocat', name: 'Octo Cat', avatar: null },
}

function mockFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      let body: unknown

      if (init?.method === 'PUT' && url.includes('/contents/')) {
        body = { content: { sha: 'sha3' } }
      } else if (init?.method === 'POST' && url.endsWith('/pulls')) {
        body = { number: 42, html_url: 'https://github.com/octocat/Neko-Code/pull/42' }
      } else if (url.endsWith('/branches')) {
        body = [
          { name: 'main', commit: { sha: 'a1' }, protected: false },
          { name: 'feature', commit: { sha: 'a2' }, protected: false },
        ]
      } else if (url.includes('/tree?')) {
        body = [
          { path: 'src/App.tsx', type: 'file', sha: 'sha1' },
          { path: 'README.md', type: 'file', sha: 'sha2' },
        ]
      } else if (url.includes('/contents/src/App.tsx')) {
        body = { path: 'src/App.tsx', sha: 'sha1', content: 'export default 1' }
      } else if (url.includes('/contents/README.md')) {
        body = { path: 'README.md', sha: 'sha2', content: '# Readme' }
      } else {
        throw new Error(`Unexpected request: ${url}`)
      }

      return {
        ok: true,
        status: 200,
        json: async () => body,
      } as Response
    }),
  )
}

function renderEditorPage() {
  return render(
    <EditorPage
      auth={auth}
      repos={[repo]}
      selectedRepo={repo}
      loading={false}
      error={null}
      theme="mocha"
      onSelectRepo={vi.fn()}
      onRetry={vi.fn()}
    />,
  )
}

async function openAppFile(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'src/App.tsx' }))
  return screen.findByLabelText('Monaco editor')
}

beforeEach(() => {
  localStorage.clear()
  mockFetch()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('EditorPage customization', () => {
  it('shows the file browser before opening a file', async () => {
    renderEditorPage()

    expect(await screen.findByRole('heading', { name: 'Files' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Monaco editor')).not.toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'src/App.tsx' })).toBeInTheDocument()
  })

  it('opens multiple files as tabs and switches between them', async () => {
    const user = userEvent.setup()
    renderEditorPage()

    const editor = await openAppFile(user)
    expect(editor).toHaveValue('export default 1')

    await user.click(screen.getByRole('button', { name: 'Files' }))
    await user.click(screen.getByRole('button', { name: 'README.md' }))
    await waitFor(() => expect(screen.getByLabelText('Monaco editor')).toHaveValue('# Readme'))

    expect(screen.getAllByRole('tab')).toHaveLength(2)

    await user.click(screen.getByRole('tab', { name: 'App.tsx' }))
    await waitFor(() => expect(screen.getByLabelText('Monaco editor')).toHaveValue('export default 1'))
  })

  it('autosaves drafts locally', async () => {
    const user = userEvent.setup()
    renderEditorPage()

    const editor = await openAppFile(user)
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await user.type(editor, 'x')

    expect(localStorage.getItem('neko-draft:octocat/Neko-Code:main:src/App.tsx')).toBe(
      'export default 1x',
    )
  })

  it('applies and persists editor settings', async () => {
    const user = userEvent.setup()
    renderEditorPage()

    await openAppFile(user)
    await user.click(screen.getByRole('button', { name: 'Настройки редактора' }))

    expect(screen.getByRole('dialog', { name: 'Настройки редактора' })).toBeInTheDocument()

    await user.selectOptions(screen.getByRole('combobox', { name: 'Font size' }), '16')

    expect(JSON.parse(localStorage.getItem('neko-editor-settings') ?? '{}')).toMatchObject({
      fontSize: 16,
    })
    expect(screen.getByLabelText('Monaco editor')).toHaveAttribute('data-font-size', '16')

    await user.click(screen.getByRole('switch', { name: 'QuickTools' }))
    expect(screen.queryByRole('button', { name: 'Tab' })).not.toBeInTheDocument()
  })

  it('opens files through Quick Open', async () => {
    const user = userEvent.setup()
    renderEditorPage()

    await openAppFile(user)
    await user.click(screen.getByRole('button', { name: 'Quick Open' }))

    const dialog = screen.getByRole('dialog', { name: 'Quick Open' })
    await user.type(within(dialog).getByLabelText('Search files'), 'README')
    await user.click(within(dialog).getByRole('button', { name: 'README.md' }))

    await waitFor(() => expect(screen.getByLabelText('Monaco editor')).toHaveValue('# Readme'))
  })

  it('commits with a custom message through the diff sheet', async () => {
    const user = userEvent.setup()
    renderEditorPage()

    const editor = await openAppFile(user)
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await user.type(editor, 'x')
    await user.click(screen.getByRole('button', { name: 'Commit' }))

    const dialog = screen.getByRole('dialog', { name: 'Commit changes' })
    const messageInput = within(dialog).getByLabelText('Commit message')
    expect(messageInput).toHaveValue('Update App.tsx')

    await user.clear(messageInput)
    await user.type(messageInput, 'feat: update editor')
    await user.click(within(dialog).getByRole('button', { name: 'Commit' }))

    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Commit changes' })).not.toBeInTheDocument(),
    )
    expect(await screen.findByText('Committed')).toBeInTheDocument()
    expect(localStorage.getItem('neko-draft:octocat/Neko-Code:main:src/App.tsx')).toBeNull()
  })

  it('creates a pull request from a feature branch', async () => {
    const user = userEvent.setup()
    renderEditorPage()

    await screen.findByRole('option', { name: 'feature' })
    await user.selectOptions(screen.getByRole('combobox', { name: 'Ветка' }), 'feature')
    await openAppFile(user)

    await user.click(screen.getByRole('button', { name: 'Create PR' }))
    const dialog = screen.getByRole('dialog', { name: 'Create pull request' })
    await user.click(within(dialog).getByRole('button', { name: 'Create PR' }))

    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Create pull request' })).not.toBeInTheDocument(),
    )
    expect(await screen.findByText('PR #42 создан')).toBeInTheDocument()
  })

  it('opens the command palette and find sheet', async () => {
    const user = userEvent.setup()
    renderEditorPage()

    await openAppFile(user)
    await user.click(screen.getByRole('button', { name: 'Command Palette' }))

    const palette = screen.getByRole('dialog', { name: 'Command Palette' })
    await user.click(within(palette).getByRole('button', { name: 'Find' }))

    expect(screen.getByRole('dialog', { name: 'Find and replace' })).toBeInTheDocument()
  })

  it('replaces all matches through the find sheet', async () => {
    const user = userEvent.setup()
    renderEditorPage()

    await openAppFile(user)
    await user.click(screen.getByRole('button', { name: 'Command Palette' }))

    const palette = screen.getByRole('dialog', { name: 'Command Palette' })
    await user.click(within(palette).getByRole('button', { name: 'Replace' }))

    const dialog = screen.getByRole('dialog', { name: 'Find and replace' })
    await user.type(within(dialog).getByLabelText('Find text'), 'default')
    await user.type(within(dialog).getByLabelText('Replacement text'), 'main')
    await user.click(within(dialog).getByRole('button', { name: 'Replace all' }))

    await waitFor(() => expect(screen.getByLabelText('Monaco editor')).toHaveValue('export main 1'))
  })
})
