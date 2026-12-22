import { X } from 'lucide-react'
import { useEffect, useState } from 'react'

export type CreatePrPayload = {
  title: string
  body: string
  head: string
  base: string
}

export function CreatePrSheet({
  open,
  branch,
  baseBranch,
  saving,
  onClose,
  onCreate,
}: {
  open: boolean
  branch: string
  baseBranch: string
  saving: boolean
  onClose: () => void
  onCreate: (payload: CreatePrPayload) => void
}) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  useEffect(() => {
    if (open) {
      setTitle(`Update ${branch}`)
      setBody('')
    }
  }, [open, branch])

  if (!open) return null

  return (
    <div className="command-backdrop" onClick={onClose}>
      <div
        className="command-sheet glass"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-label="Create pull request"
      >
        <div className="command-sheet-header">
          <span>Create pull request</span>
          <button type="button" className="icon-button small" aria-label="Закрыть" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form
          className="commit-form"
          onSubmit={(event) => {
            event.preventDefault()
            if (title.trim()) onCreate({ title: title.trim(), body: body.trim(), head: branch, base: baseBranch })
          }}
        >
          <p className="meta">
            {branch} → {baseBranch}
          </p>
          <label className="sheet-field">
            <span>Title</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              aria-label="PR title"
              autoFocus
            />
          </label>
          <label className="sheet-field">
            <span>Description</span>
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              aria-label="PR description"
              rows={4}
            />
          </label>
          <div className="sheet-actions">
            <button type="button" className="text-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="text-button primary" disabled={saving || !title.trim()}>
              {saving ? 'Creating...' : 'Create PR'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
