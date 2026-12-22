import Editor, { type OnMount } from '@monaco-editor/react'
import { ArrowLeft, Folder, FolderOpen, GitBranch, RefreshCw, SlidersHorizontal, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import '../lib/monaco'
import {
  apiFetch,
  type AuthMe,
  type FileContent,
  type FileUpdateResponse,
  type GitHubBranch,
  type PullRequest,
  type RepoFile,
  type Repository,
} from '../lib/api'
import { encodePath, getFileIcon, getLanguageFromPath, languageOptions } from '../lib/editor'
import {
  clearEditorDraft,
  editorDraftKey,
  loadEditorDraft,
  loadEditorSettings,
  saveEditorDraft,
  saveEditorSettings,
  quickToolItems,
  type EditorSettings,
  type QuickToolAction,
} from '../lib/editorSettings'
import { CommitSheet } from './CommitSheet'
import { CreatePrSheet, type CreatePrPayload } from './CreatePrSheet'
import { EditorSettingsSheet } from './EditorSettings'
import { QuickOpen } from './QuickOpen'
import { QuickTools } from './QuickTools'
import { ErrorCard, LoginPanel, StatusCard } from './States'

type EditorPageProps = {
  auth: AuthMe | null
  repos: Repository[]
  selectedRepo: Repository | null
  loading: boolean
  error: string | null
  theme: string
  onSelectRepo: (repo: Repository) => void
  onRetry: () => void
}

type CachedFile = {
  content: string
  sha: string
}

function fileCacheKey(repo: Repository, branch: string, path: string): string {
  return `${repo.full_name}:${branch}:${path}`
}

export default function EditorPage({
  auth,
  repos,
  selectedRepo,
  loading,
  error,
  theme,
  onSelectRepo,
  onRetry,
}: EditorPageProps) {
  const [files, setFiles] = useState<RepoFile[]>([])
  const [openFiles, setOpenFiles] = useState<RepoFile[]>([])
  const [activeFilePath, setActiveFilePath] = useState<string | null>(null)
  const [fileContent, setFileContent] = useState('')
  const [savedContent, setSavedContent] = useState('')
  const [fileSha, setFileSha] = useState('')
  const [language, setLanguage] = useState('plaintext')
  const [fileSearch, setFileSearch] = useState('')
  const [branches, setBranches] = useState<string[]>([])
  const [branchSelection, setBranchSelection] = useState<{ repo: string; branch: string } | null>(null)
  const [loadingFiles, setLoadingFiles] = useState(false)
  const [loadingFile, setLoadingFile] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [editorError, setEditorError] = useState<string | null>(null)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)
  const [settings, setSettings] = useState<EditorSettings>(() => loadEditorSettings())
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [commitOpen, setCommitOpen] = useState(false)
  const [createPrOpen, setCreatePrOpen] = useState(false)
  const [quickOpen, setQuickOpen] = useState(false)
  const [creatingPr, setCreatingPr] = useState(false)
  const [editorMode, setEditorMode] = useState<'view' | 'edit'>('view')
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 })
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null)
  const fileCache = useRef<Record<string, CachedFile>>({})

  const selectedBranch =
    selectedRepo && branchSelection?.repo === selectedRepo.full_name
      ? branchSelection.branch
      : selectedRepo?.default_branch ?? ''

  const activeFile = openFiles.find((file) => file.path === activeFilePath) ?? null

  const openFile = useCallback(
    async (repo: Repository, file: RepoFile, branch: string) => {
      setLoadingFile(true)
      setEditorError(null)
      setSavedMessage(null)

      const cacheKey = fileCacheKey(repo, branch, file.path)
      const draftKey = editorDraftKey(repo.full_name, branch, file.path)

      try {
        const cached = fileCache.current[cacheKey]
        let data: CachedFile
        if (cached) {
          data = cached
        } else {
          const content = await apiFetch<FileContent>(
            `/api/github/repos/${repo.owner.login}/${repo.name}/contents/${encodePath(file.path)}?ref=${encodeURIComponent(branch)}`,
          )
          data = { content: content.content, sha: content.sha }
          fileCache.current[cacheKey] = data
        }

        setOpenFiles((current) =>
          current.some((item) => item.path === file.path) ? current : [...current, file],
        )
        setActiveFilePath(file.path)
        setEditorMode('view')
        setCursorPosition({ line: 1, column: 1 })
        setFileSha(data.sha)
        setSavedContent(data.content)
        setLanguage(getLanguageFromPath(file.path))

        const draft = loadEditorDraft(draftKey)
        if (draft !== null && draft !== data.content) {
          setFileContent(draft)
          setDirty(true)
          setSavedMessage('Черновик восстановлен')
        } else {
          if (draft !== null) clearEditorDraft(draftKey)
          setFileContent(data.content)
          setDirty(false)
        }
      } catch (err) {
        setEditorError(err instanceof Error ? err.message : 'Не удалось открыть файл')
      } finally {
        setLoadingFile(false)
      }
    },
    [],
  )

  const loadFiles = useCallback(
    async (repo: Repository, branch: string) => {
      setLoadingFiles(true)
      setEditorError(null)
      setFiles([])
      setOpenFiles([])
      setActiveFilePath(null)
      setFileContent('')
      setSavedContent('')
      setFileSha('')
      setDirty(false)
      setCursorPosition({ line: 1, column: 1 })

      const cachePrefix = `${repo.full_name}:${branch}:`
      Object.keys(fileCache.current).forEach((key) => {
        if (key.startsWith(cachePrefix)) delete fileCache.current[key]
      })

      try {
        const [branchData, treeData] = await Promise.all([
          apiFetch<GitHubBranch[]>(`/api/github/repos/${repo.owner.login}/${repo.name}/branches`),
          apiFetch<RepoFile[]>(
            `/api/github/repos/${repo.owner.login}/${repo.name}/tree?branch=${encodeURIComponent(branch)}`,
          ),
        ])
        setBranches(branchData.map((item) => item.name))
        setBranchSelection({ repo: repo.full_name, branch })
        setFiles(treeData)
      } catch (err) {
        setEditorError(err instanceof Error ? err.message : 'Не удалось загрузить файлы')
      } finally {
        setLoadingFiles(false)
      }
    },
    [],
  )

  useEffect(() => {
    if (selectedRepo) void loadFiles(selectedRepo, selectedRepo.default_branch)
  }, [selectedRepo, loadFiles])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'p') {
        event.preventDefault()
        setQuickOpen(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const changeBranch = (branch: string) => {
    if (!selectedRepo) return
    setBranchSelection({ repo: selectedRepo.full_name, branch })
    void loadFiles(selectedRepo, branch)
  }

  const commitFile = async (message: string) => {
    if (!selectedRepo || !activeFile) return

    setSaving(true)
    setEditorError(null)
    setSavedMessage(null)

    try {
      const response = await apiFetch<FileUpdateResponse>(
        `/api/github/repos/${selectedRepo.owner.login}/${selectedRepo.name}/contents/${encodePath(activeFile.path)}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: fileContent,
            message,
            sha: fileSha,
            branch: selectedBranch,
          }),
        },
      )
      setFileSha(response.content.sha)
      setSavedContent(fileContent)
      setDirty(false)
      clearEditorDraft(editorDraftKey(selectedRepo.full_name, selectedBranch, activeFile.path))
      fileCache.current[fileCacheKey(selectedRepo, selectedBranch, activeFile.path)] = {
        content: fileContent,
        sha: response.content.sha,
      }
      setCommitOpen(false)
      setEditorMode('view')
      setSavedMessage('Committed')
    } catch (err) {
      setEditorError(err instanceof Error ? err.message : 'Не удалось сохранить файл')
    } finally {
      setSaving(false)
    }
  }

  const createPr = async (payload: CreatePrPayload) => {
    if (!selectedRepo) return

    setCreatingPr(true)
    setEditorError(null)
    setSavedMessage(null)

    try {
      const pr = await apiFetch<PullRequest>(
        `/api/github/repos/${selectedRepo.owner.login}/${selectedRepo.name}/pulls`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      )
      setCreatePrOpen(false)
      setSavedMessage(`PR #${pr.number} создан`)
    } catch (err) {
      setEditorError(err instanceof Error ? err.message : 'Не удалось создать PR')
    } finally {
      setCreatingPr(false)
    }
  }

  const discardChanges = () => {
    if (!selectedRepo || !activeFile) return
    setFileContent(savedContent)
    setDirty(false)
    clearEditorDraft(editorDraftKey(selectedRepo.full_name, selectedBranch, activeFile.path))
    setSavedMessage('Изменения отброшены')
  }

  const closeFile = (path: string) => {
    if (!selectedRepo) return
    const index = openFiles.findIndex((file) => file.path === path)
    const next = openFiles.filter((file) => file.path !== path)
    setOpenFiles(next)

    if (activeFilePath === path) {
      const neighbor = next[Math.min(index, next.length - 1)] ?? null
      if (neighbor) {
        void openFile(selectedRepo, neighbor, selectedBranch)
      } else {
        setActiveFilePath(null)
        setFileContent('')
        setSavedContent('')
        setFileSha('')
        setDirty(false)
      }
    }
  }

  const updateSettings = (next: EditorSettings) => {
    setSettings(next)
    saveEditorSettings(next)
  }

  const handleEditorMount: OnMount = (editor) => {
    editorRef.current = editor
    const position = editor.getPosition()
    if (position) setCursorPosition({ line: position.lineNumber, column: position.column })
    editor.onDidChangeCursorPosition((event) => {
      setCursorPosition({ line: event.position.lineNumber, column: event.position.column })
    })
  }

  const insertText = (text: string) => {
    const editor = editorRef.current
    if (!editor) return
    const selection = editor.getSelection()
    if (!selection) return
    editor.focus()
    editor.executeEdits('quicktools', [{ range: selection, text, forceMoveMarkers: true }])
  }

  const runEditorAction = (action: QuickToolAction) => {
    const editor = editorRef.current
    if (!editor) return
    editor.focus()

    if (action === 'undo') {
      editor.getModel()?.undo()
      return
    }
    if (action === 'redo') {
      editor.getModel()?.redo()
      return
    }

    const actionId =
      action === 'format'
        ? 'editor.action.formatDocument'
        : action === 'find'
          ? 'editor.action.startFind'
          : 'editor.action.gotoLine'
    const editorAction = editor.getAction(actionId)
    if (editorAction) void editorAction.run()
  }

  if (loading && !auth) {
    return <StatusCard>Загрузка...</StatusCard>
  }

  if (!auth) {
    return <LoginPanel />
  }

  if (loading) {
    return <StatusCard>Загрузка данных...</StatusCard>
  }

  if (error) {
    return <ErrorCard message={error} onRetry={onRetry} />
  }

  if (!selectedRepo) {
    return <StatusCard>Нет доступных репозиториев</StatusCard>
  }

  const filteredFiles = files.filter((file) =>
    file.path.toLowerCase().includes(fileSearch.toLowerCase()),
  )
  const visibleQuickTools = quickToolItems.filter((item) => settings.quickToolsItems.includes(item.id))

  return (
    <div className={`screen editor-screen ${activeFile ? 'editor-full' : 'files-browser-screen'}`}>
      <header className="page-header">
        {activeFile ? (
          <button
            type="button"
            className="text-button back-button"
            onClick={() => setActiveFilePath(null)}
          >
            <ArrowLeft size={16} />
            Files
          </button>
        ) : (
          <h1>Files</h1>
        )}
        <div className="editor-header-actions">
          {activeFile && (
            <button
              type="button"
              className="icon-button"
              aria-label="Quick Open"
              onClick={() => setQuickOpen(true)}
            >
              <FolderOpen size={20} />
            </button>
          )}
          {activeFile && (
            <button
              type="button"
              className="icon-button"
              aria-label="Настройки редактора"
              onClick={() => setSettingsOpen(true)}
            >
              <SlidersHorizontal size={20} />
            </button>
          )}
          <button
            type="button"
            className="icon-button"
            aria-label="Обновить файлы"
            onClick={() => void loadFiles(selectedRepo, selectedBranch)}
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </header>

      {!activeFile && (
        <>
          <label className="repo-picker">
            <Folder size={16} />
            <select
              aria-label="Репозиторий"
              value={selectedRepo.full_name}
              onChange={(event) => {
                const repo = repos.find((item) => item.full_name === event.target.value)
                if (repo) onSelectRepo(repo)
              }}
            >
              {repos.map((repo) => (
                <option key={repo.id} value={repo.full_name}>
                  {repo.full_name}
                </option>
              ))}
            </select>
          </label>

          <label className="repo-picker">
            <GitBranch size={16} />
            <select
              aria-label="Ветка"
              value={selectedBranch}
              onChange={(event) => changeBranch(event.target.value)}
            >
              {!branches.includes(selectedBranch) && (
                <option value={selectedBranch}>{selectedBranch}</option>
              )}
              {branches.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
          </label>
        </>
      )}

      {editorError && <ErrorCard message={editorError} onRetry={() => void loadFiles(selectedRepo, selectedBranch)} />}

      {!activeFile ? (
        <section className="files-browser">
          <input
            className="file-search"
            value={fileSearch}
            onChange={(event) => setFileSearch(event.target.value)}
            placeholder="Поиск файла..."
            aria-label="Поиск файла"
          />
          <div className="file-list files-browser-list">
            {loadingFiles ? (
              <p className="meta">Загрузка файлов...</p>
            ) : filteredFiles.length === 0 ? (
              <p className="meta">Файлы не найдены</p>
            ) : (
              filteredFiles.slice(0, 200).map((file) => {
                const Icon = getFileIcon(file.path)
                return (
                  <button
                    key={file.path}
                    type="button"
                    className="file-item"
                    onClick={() => void openFile(selectedRepo, file, selectedBranch)}
                  >
                    <Icon size={18} />
                    <span>{file.path}</span>
                  </button>
                )
              })
            )}
          </div>
        </section>
      ) : (
        <section className="editor-panel editor-panel-full">
          {openFiles.length > 0 && (
            <div className="editor-tabs" role="tablist" aria-label="Открытые файлы">
              {openFiles.map((file) => {
                const Icon = getFileIcon(file.path)
                const name = file.path.split('/').pop() ?? file.path
                const active = file.path === activeFilePath
                return (
                  <div key={file.path} className={active ? 'editor-tab active' : 'editor-tab'}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className="editor-tab-main"
                      onClick={() => void openFile(selectedRepo, file, selectedBranch)}
                    >
                      <Icon size={14} />
                      <span>{name}</span>
                    </button>
                    <button
                      type="button"
                      className="editor-tab-close"
                      aria-label={`Закрыть ${file.path}`}
                      onClick={() => closeFile(file.path)}
                    >
                      <X size={12} />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
          <div className="editor-toolbar">
            <span className="file-name">{activeFile.path}</span>
            <span className="meta">{selectedBranch}</span>
            {dirty && <span className="meta">Unsaved changes</span>}
            <button
              type="button"
              className="text-button"
              disabled={editorMode === 'edit' && dirty}
              onClick={() => setEditorMode((current) => (current === 'view' ? 'edit' : 'view'))}
            >
              {editorMode === 'view' ? 'Edit' : 'View'}
            </button>
          </div>
          {savedMessage && <p className="meta">{savedMessage}</p>}
          {loadingFile ? (
            <StatusCard>Загрузка файла...</StatusCard>
          ) : (
            <>
              <div className="editor-full-code">
                <Editor
                  height="100%"
                  language={language}
                  value={fileContent}
                  onChange={(value) => {
                    const content = value ?? ''
                    setFileContent(content)
                    setDirty(true)
                    setSavedMessage(null)
                    if (selectedRepo) {
                      saveEditorDraft(editorDraftKey(selectedRepo.full_name, selectedBranch, activeFile.path), content)
                    }
                  }}
                  onMount={handleEditorMount}
                  theme={theme === 'latte' ? 'vs' : 'vs-dark'}
                  options={{
                    readOnly: editorMode === 'view',
                    minimap: { enabled: settings.minimap },
                    fontSize: settings.fontSize,
                    tabSize: settings.tabSize,
                    wordWrap: settings.wordWrap ? 'on' : 'off',
                    lineNumbers: settings.lineNumbers ? 'on' : 'off',
                    automaticLayout: true,
                  }}
                />
              </div>
              <div className="editor-statusbar">
                <span>
                  Ln {cursorPosition.line}, Col {cursorPosition.column}
                </span>
                <span>{language}</span>
                <span>Tab {settings.tabSize}</span>
                <span>UTF-8</span>
                <span>{editorMode === 'view' ? 'View' : 'Edit'}</span>
                {dirty && <span>Modified</span>}
              </div>
              <div className="editor-bottom glass inline">
                {editorMode === 'edit' && settings.quickTools && (
                  <QuickTools items={visibleQuickTools} onInsert={insertText} onAction={runEditorAction} />
                )}
                <div className="editor-actions">
                  <select
                    aria-label="Язык"
                    value={language}
                    onChange={(event) => setLanguage(event.target.value)}
                  >
                    {languageOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {editorMode === 'edit' && (
                    <>
                      <button
                        type="button"
                        className="text-button"
                        disabled={saving || !dirty}
                        onClick={() => setCommitOpen(true)}
                      >
                        Commit
                      </button>
                      {dirty && (
                        <button type="button" className="text-button" disabled={saving} onClick={discardChanges}>
                          Отменить
                        </button>
                      )}
                    </>
                  )}
                  {selectedBranch !== selectedRepo.default_branch && (
                    <button
                      type="button"
                      className="text-button"
                      disabled={creatingPr}
                      onClick={() => setCreatePrOpen(true)}
                    >
                      Create PR
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      )}

      <EditorSettingsSheet
        open={settingsOpen}
        settings={settings}
        onChange={updateSettings}
        onClose={() => setSettingsOpen(false)}
      />
      <CommitSheet
        open={commitOpen}
        filePath={activeFile?.path ?? ''}
        branch={selectedBranch}
        before={savedContent}
        after={fileContent}
        saving={saving}
        onClose={() => setCommitOpen(false)}
        onCommit={(message) => void commitFile(message)}
      />
      <CreatePrSheet
        open={createPrOpen}
        branch={selectedBranch}
        baseBranch={selectedRepo.default_branch}
        saving={creatingPr}
        onClose={() => setCreatePrOpen(false)}
        onCreate={(payload) => void createPr(payload)}
      />
      <QuickOpen
        open={quickOpen}
        files={files}
        onClose={() => setQuickOpen(false)}
        onSelect={(file) => {
          setQuickOpen(false)
          void openFile(selectedRepo, file, selectedBranch)
        }}
      />
    </div>
  )
}
