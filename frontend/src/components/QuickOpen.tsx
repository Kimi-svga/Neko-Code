import { X } from 'lucide-react'
import { useEffect, useState } from 'react'

import type { RepoFile } from '../lib/api'
import { getFileIcon } from '../lib/editor'

export function QuickOpen({
  open,
  files,
  onClose,
  onSelect,
}: {
  open: boolean
  files: RepoFile[]
  onClose: () => void
  onSelect: (file: RepoFile) => void
}) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (open) setQuery('')
  }, [open])

  if (!open) return null

  const filtered = files
    .filter((file) => file.path.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 100)

  return (
    <div className="command-backdrop" onClick={onClose}>
      <div
        className="command-sheet glass"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-label="Quick Open"
      >
        <div className="command-sheet-header">
          <span>Quick Open</span>
          <button type="button" className="icon-button small" aria-label="Закрыть" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <input
          className="file-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search files..."
          aria-label="Search files"
          autoFocus
        />
        <div className="command-list quick-open-list">
          {filtered.length === 0 ? (
            <p className="meta">Files not found</p>
          ) : (
            filtered.map((file) => {
              const Icon = getFileIcon(file.path)
              return (
                <button
                  key={file.path}
                  type="button"
                  className="command-item"
                  onClick={() => onSelect(file)}
                >
                  <span>{file.path}</span>
                  <Icon size={16} />
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
