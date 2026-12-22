import Editor from '@monaco-editor/react'
import { Folder, GitBranch, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import '../lib/monaco'
import {
  apiFetch,
  type AuthMe,
  type FileContent,
  type FileUpdateResponse,
  type GitHubBranch,
  type RepoFile,
  type Repository,
} from '../lib/api'
import { encodePath, getFileIcon, getLanguageFromPath, languageOptions } from '../lib/editor'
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
  const [selectedFile, setSelectedFile] = useState<RepoFile | null>(null)
  const [fileContent, setFileContent] = useState('')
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

  const selectedBranch =
    selectedRepo && branchSelection?.repo === selectedRepo.full_name
      ? branchSelection.branch
      : selectedRepo?.default_branch ?? ''

  const openFile = useCallback(
    async (file: RepoFile, branch: string) => {
      if (!selectedRepo) return

      setLoadingFile(true)
      setEditorError(null)
      setSavedMessage(null)

      try {
        const data = await apiFetch<FileContent>(
          `/api/github/repos/${selectedRepo.owner.login}/${selectedRepo.name}/contents/${encodePath(file.path)}?ref=${encodeURIComponent(branch)}`,
        )
        setSelectedFile(file)
        setFileContent(data.content)
        setFileSha(data.sha)
        setLanguage(getLanguageFromPath(file.path))
        setDirty(false)
      } catch (err) {
        setEditorError(err instanceof Error ? err.message : 'Не удалось открыть файл')
      } finally {
        setLoadingFile(false)
      }
    },
    [selectedRepo],
  )

  const loadFiles = useCallback(
    async (repo: Repository, branch: string) => {
      setLoadingFiles(true)
      setEditorError(null)
      setFiles([])
      setSelectedFile(null)
      setFileContent('')
      setFileSha('')
      setDirty(false)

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
        if (treeData.length > 0) await openFile(treeData[0], branch)
      } catch (err) {
        setEditorError(err instanceof Error ? err.message : 'Не удалось загрузить файлы')
      } finally {
        setLoadingFiles(false)
      }
    },
    [openFile],
  )

  useEffect(() => {
    if (selectedRepo) void loadFiles(selectedRepo, selectedRepo.default_branch)
  }, [selectedRepo, loadFiles])

  const changeBranch = (branch: string) => {
    if (!selectedRepo) return
    setBranchSelection({ repo: selectedRepo.full_name, branch })
    void loadFiles(selectedRepo, branch)
  }

  const saveFile = async () => {
    if (!selectedRepo || !selectedFile) return

    setSaving(true)
    setEditorError(null)
    setSavedMessage(null)

    try {
      const response = await apiFetch<FileUpdateResponse>(
        `/api/github/repos/${selectedRepo.owner.login}/${selectedRepo.name}/contents/${encodePath(selectedFile.path)}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: fileContent,
            message: `Update ${selectedFile.path}`,
            sha: fileSha,
            branch: selectedBranch,
          }),
        },
      )
      setFileSha(response.content.sha)
      setDirty(false)
      setSavedMessage('Сохранено')
    } catch (err) {
      setEditorError(err instanceof Error ? err.message : 'Не удалось сохранить файл')
    } finally {
      setSaving(false)
    }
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

  return (
    <div className="screen editor-screen">
      <header className="page-header">
        <h1>Код</h1>
        <button
          type="button"
          className="icon-button"
          aria-label="Обновить файлы"
          onClick={() => void loadFiles(selectedRepo, selectedBranch)}
        >
          <RefreshCw size={20} />
        </button>
      </header>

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

      {editorError && <ErrorCard message={editorError} onRetry={() => void loadFiles(selectedRepo, selectedBranch)} />}

      <div className="editor-layout">
        <aside className="file-sidebar">
          <input
            className="file-search"
            value={fileSearch}
            onChange={(event) => setFileSearch(event.target.value)}
            placeholder="Поиск файла..."
            aria-label="Поиск файла"
          />
          <div className="file-list">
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
                    className={selectedFile?.path === file.path ? 'file-item active' : 'file-item'}
                    onClick={() => void openFile(file, selectedBranch)}
                  >
                    <Icon size={16} />
                    <span>{file.path}</span>
                  </button>
                )
              })
            )}
          </div>
        </aside>

        <section className="editor-panel">
          {loadingFile ? (
            <StatusCard>Загрузка файла...</StatusCard>
          ) : selectedFile ? (
            <>
              <div className="editor-toolbar">
                <span className="file-name">{selectedFile.path}</span>
                {dirty && <span className="meta">Unsaved changes</span>}
              </div>
              {savedMessage && <p className="meta">{savedMessage}</p>}
              <Editor
                height="60vh"
                language={language}
                value={fileContent}
                onChange={(value) => {
                  setFileContent(value ?? '')
                  setDirty(true)
                  setSavedMessage(null)
                }}
                theme={theme === 'latte' ? 'vs' : 'vs-dark'}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  automaticLayout: true,
                }}
              />
              <div className="editor-actions glass">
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
                <button
                  type="button"
                  className="text-button"
                  disabled={saving || !dirty}
                  onClick={() => void saveFile()}
                >
                  {saving ? 'Сохранение...' : 'Сохранить'}
                </button>
              </div>
            </>
          ) : (
            <StatusCard>Выбери файл слева</StatusCard>
          )}
        </section>
      </div>
    </div>
  )
}
