import { X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { computeDiff } from '../lib/diff'

export function CommitSheet({
  open,
  filePath,
  branch,
  before,
  after,
  saving,
  onClose,
  onCommit,
}: {
  open: boolean
  filePath: string
  branch: string
  before: string
  after: string
  saving: boolean
  onClose: () => void
  onCommit: (message: string) => void
}) {
  const [message, setMessage] = useState('')
  const diff = useMemo(() => computeDiff(before, after), [before, after])

  useEffect(() => {
    if (open) {
      const name = filePath.split('/').pop() ?? filePath
      setMessage(`Update ${name}`)
    }
  }, [open, filePath])

  if (!open) return null

  return (
    <div className="command-backdrop" onClick={onClose}>
      <div
        className="command-sheet glass commit-sheet"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-label="Commit changes"
      >
        <div className="command-sheet-header">
          <span>Commit changes</span>
          <button type="button" className="icon-button small" aria-label="Закрыть" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form
          className="commit-form"
          onSubmit={(event) => {
            event.preventDefault()
            if (message.trim()) onCommit(message.trim())
          }}
        >
          <p className="meta">
            {filePath} · {branch}
          </p>
          <label className="sheet-field">
            <span>Commit message</span>
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              aria-label="Commit message"
              autoFocus
            />
          </label>
          <div className="diff-preview" aria-label="Diff preview">
            {diff.map((line, index) => (
              <div key={`${index}-${line.type}`} className={`diff-line ${line.type}`}>
                <span>{line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}</span>
                <code>{line.text || ' '}</code>
              </div>
            ))}
          </div>
          <div className="sheet-actions">
            <button type="button" className="text-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="text-button primary" disabled={saving || !message.trim()}>
              {saving ? 'Committing...' : 'Commit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
