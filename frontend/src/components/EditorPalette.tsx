import { X } from 'lucide-react'
import { useEffect, useState } from 'react'

import type { RepoFile } from '../lib/api'
import { getFileIcon } from '../lib/editor'

const commands = [
  { id: 'find', label: 'Find' },
  { id: 'replace', label: 'Replace' },
  { id: 'goto-line', label: 'Go to line' },
  { id: 'format', label: 'Format document' },
  { id: 'undo', label: 'Undo' },
  { id: 'redo', label: 'Redo' },
  { id: 'toggle-mode', label: 'Toggle view/edit' },
  { id: 'commit', label: 'Commit' },
  { id: 'create-pr', label: 'Create PR' },
  { id: 'quick-open', label: 'Quick Open' },
]

export function EditorPalette({
  open,
  files,
  onClose,
  onSelectFile,
  onSelectCommand,
}: {
  open: boolean
  files: RepoFile[]
  onClose: () => void
  onSelectFile: (file: RepoFile) => void
  onSelectCommand: (command: string) => void
}) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (open) setQuery('')
  }, [open])

  if (!open) return null

  const normalizedQuery = query.toLowerCase()
  const filteredCommands = commands.filter((command) => command.label.toLowerCase().includes(normalizedQuery))
  const filteredFiles = files
    .filter((file) => file.path.toLowerCase().includes(normalizedQuery))
    .slice(0, 50)

  return (
    <div className="command-backdrop" onClick={onClose}>
      <div
        className="command-sheet glass"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-label="Command Palette"
      >
        <div className="command-sheet-header">
          <span>Command Palette</span>
          <button type="button" className="icon-button small" aria-label="Закрыть" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <input
          className="file-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Type a command or file..."
          aria-label="Search commands and files"
          autoFocus
        />
        <div className="command-list editor-palette-list">
          {filteredCommands.length > 0 && (
            <>
              <p className="meta palette-section">Commands</p>
              {filteredCommands.map((command) => (
                <button
                  key={command.id}
                  type="button"
                  className="command-item"
                  onClick={() => onSelectCommand(command.id)}
                >
                  <span>{command.label}</span>
                </button>
              ))}
            </>
          )}
          {filteredFiles.length > 0 && (
            <>
              <p className="meta palette-section">Files</p>
              {filteredFiles.map((file) => {
                const Icon = getFileIcon(file.path)
                return (
                  <button
                    key={file.path}
                    type="button"
                    className="command-item"
                    onClick={() => onSelectFile(file)}
                  >
                    <span>{file.path}</span>
                    <Icon size={16} />
                  </button>
                )
              })}
            </>
          )}
          {filteredCommands.length === 0 && filteredFiles.length === 0 && (
            <p className="meta">Nothing found</p>
          )}
        </div>
      </div>
    </div>
  )
}
