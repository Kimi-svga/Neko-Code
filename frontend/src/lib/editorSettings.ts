export type EditorSettings = {
  fontSize: number
  tabSize: number
  wordWrap: boolean
  minimap: boolean
  lineNumbers: boolean
  quickTools: boolean
  quickToolsItems: string[]
}

export type QuickToolAction = 'format' | 'find' | 'replace' | 'goto-line' | 'undo' | 'redo'

export type QuickToolItem = {
  id: string
  label: string
  insert?: string
  action?: QuickToolAction
}

export const quickToolItems: QuickToolItem[] = [
  { id: 'tab', label: 'Tab', insert: '\t' },
  { id: 'enter', label: 'Enter', insert: '\n' },
  { id: 'brace-open', label: '{', insert: '{' },
  { id: 'brace-close', label: '}', insert: '}' },
  { id: 'paren-open', label: '(', insert: '(' },
  { id: 'paren-close', label: ')', insert: ')' },
  { id: 'bracket-open', label: '[', insert: '[' },
  { id: 'bracket-close', label: ']', insert: ']' },
  { id: 'quote', label: '"', insert: '"' },
  { id: 'apostrophe', label: "'", insert: "'" },
  { id: 'semicolon', label: ';', insert: ';' },
  { id: 'equals', label: '=', insert: '=' },
  { id: 'plus', label: '+', insert: '+' },
  { id: 'minus', label: '-', insert: '-' },
  { id: 'slash', label: '/', insert: '/' },
  { id: 'format', label: 'Format', action: 'format' },
  { id: 'find', label: 'Find', action: 'find' },
  { id: 'replace', label: 'Replace', action: 'replace' },
  { id: 'goto-line', label: 'Go to line', action: 'goto-line' },
  { id: 'undo', label: 'Undo', action: 'undo' },
  { id: 'redo', label: 'Redo', action: 'redo' },
]

const defaultQuickToolIds = [
  'tab',
  'enter',
  'brace-open',
  'brace-close',
  'paren-open',
  'paren-close',
  'quote',
  'semicolon',
  'format',
  'find',
  'replace',
  'goto-line',
  'undo',
  'redo',
]

export const defaultEditorSettings: EditorSettings = {
  fontSize: 13,
  tabSize: 2,
  wordWrap: false,
  minimap: false,
  lineNumbers: true,
  quickTools: true,
  quickToolsItems: defaultQuickToolIds,
}

const STORAGE_KEY = 'neko-editor-settings'
const knownQuickToolIds = new Set(quickToolItems.map((item) => item.id))
const fontSizes = new Set([12, 13, 14, 16, 18, 20])
const tabSizes = new Set([2, 4, 8])

export function loadEditorSettings(): EditorSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultEditorSettings

    const parsed = JSON.parse(raw) as Partial<EditorSettings>
    return {
      fontSize: typeof parsed.fontSize === 'number' && fontSizes.has(parsed.fontSize)
        ? parsed.fontSize
        : defaultEditorSettings.fontSize,
      tabSize: typeof parsed.tabSize === 'number' && tabSizes.has(parsed.tabSize)
        ? parsed.tabSize
        : defaultEditorSettings.tabSize,
      wordWrap: typeof parsed.wordWrap === 'boolean' ? parsed.wordWrap : defaultEditorSettings.wordWrap,
      minimap: typeof parsed.minimap === 'boolean' ? parsed.minimap : defaultEditorSettings.minimap,
      lineNumbers: typeof parsed.lineNumbers === 'boolean' ? parsed.lineNumbers : defaultEditorSettings.lineNumbers,
      quickTools: typeof parsed.quickTools === 'boolean' ? parsed.quickTools : defaultEditorSettings.quickTools,
      quickToolsItems: Array.isArray(parsed.quickToolsItems)
        ? parsed.quickToolsItems.filter((id): id is string => typeof id === 'string' && knownQuickToolIds.has(id))
        : defaultEditorSettings.quickToolsItems,
    }
  } catch {
    return defaultEditorSettings
  }
}

export function saveEditorSettings(settings: EditorSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    return
  }
}

export function editorDraftKey(repo: string, branch: string, path: string): string {
  return `neko-draft:${repo}:${branch}:${path}`
}

export function loadEditorDraft(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function saveEditorDraft(key: string, content: string): void {
  try {
    localStorage.setItem(key, content)
  } catch {
    return
  }
}

export function clearEditorDraft(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    return
  }
}
