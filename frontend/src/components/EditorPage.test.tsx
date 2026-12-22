import { render, screen, waitFor } from '@testing-library/react'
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
      } else if (url.endsWith('/branches')) {
        body = [{ name: 'main', commit: { sha: 'a1' }, protected: false }]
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

beforeEach(() => {
  localStorage.clear()
  mockFetch()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('EditorPage customization', () => {
  it('opens multiple files as tabs and switches between them', async () => {
    const user = userEvent.setup()
    renderEditorPage()

    const editor = await screen.findByLabelText('Monaco editor')
    expect(editor).toHaveValue('export default 1')

    await user.click(screen.getByRole('button', { name: 'README.md' }))
    await waitFor(() => expect(screen.getByLabelText('Monaco editor')).toHaveValue('# Readme'))

    expect(screen.getAllByRole('tab')).toHaveLength(2)

    await user.click(screen.getByRole('tab', { name: 'App.tsx' }))
    await waitFor(() => expect(screen.getByLabelText('Monaco editor')).toHaveValue('export default 1'))
  })

  it('autosaves drafts locally', async () => {
    const user = userEvent.setup()
    renderEditorPage()

    const editor = await screen.findByLabelText('Monaco editor')
    await user.type(editor, 'x')

    expect(localStorage.getItem('neko-draft:octocat/Neko-Code:main:src/App.tsx')).toBe(
      'export default 1x',
    )
  })

  it('applies and persists editor settings', async () => {
    const user = userEvent.setup()
    renderEditorPage()

    await screen.findByLabelText('Monaco editor')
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
})
