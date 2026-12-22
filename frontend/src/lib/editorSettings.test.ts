import { beforeEach, describe, expect, it } from 'vitest'

import {
  clearEditorDraft,
  defaultEditorSettings,
  editorDraftKey,
  loadEditorDraft,
  loadEditorSettings,
  saveEditorDraft,
  saveEditorSettings,
} from './editorSettings'

beforeEach(() => {
  localStorage.clear()
})

describe('editor settings', () => {
  it('returns defaults when nothing is stored', () => {
    expect(loadEditorSettings()).toEqual(defaultEditorSettings)
  })

  it('persists custom settings', () => {
    const settings = {
      ...defaultEditorSettings,
      fontSize: 18,
      tabSize: 4,
      wordWrap: true,
      minimap: true,
      lineNumbers: false,
      quickTools: false,
      quickToolsItems: ['tab', 'format'],
    }

    saveEditorSettings(settings)

    expect(loadEditorSettings()).toEqual(settings)
  })

  it('filters unknown quick tool ids', () => {
    localStorage.setItem(
      'neko-editor-settings',
      JSON.stringify({ ...defaultEditorSettings, quickToolsItems: ['tab', 'unknown', 'format'] }),
    )

    expect(loadEditorSettings().quickToolsItems).toEqual(['tab', 'format'])
  })
})

describe('editor drafts', () => {
  it('saves, loads and clears drafts', () => {
    const key = editorDraftKey('octocat/Neko-Code', 'main', 'src/App.tsx')

    expect(key).toBe('neko-draft:octocat/Neko-Code:main:src/App.tsx')
    expect(loadEditorDraft(key)).toBeNull()

    saveEditorDraft(key, 'draft content')
    expect(loadEditorDraft(key)).toBe('draft content')

    clearEditorDraft(key)
    expect(loadEditorDraft(key)).toBeNull()
  })
})
