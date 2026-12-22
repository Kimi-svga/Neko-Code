import { X } from 'lucide-react'

export function FindReplaceSheet({
  open,
  query,
  replacement,
  matchCount,
  currentMatch,
  readOnly,
  onQueryChange,
  onReplacementChange,
  onClose,
  onFindPrevious,
  onFindNext,
  onReplace,
  onReplaceAll,
}: {
  open: boolean
  query: string
  replacement: string
  matchCount: number
  currentMatch: number
  readOnly: boolean
  onQueryChange: (value: string) => void
  onReplacementChange: (value: string) => void
  onClose: () => void
  onFindPrevious: () => void
  onFindNext: () => void
  onReplace: () => void
  onReplaceAll: () => void
}) {
  if (!open) return null

  const hasMatches = matchCount > 0

  return (
    <div className="command-backdrop" onClick={onClose}>
      <div
        className="command-sheet glass"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-label="Find and replace"
      >
        <div className="command-sheet-header">
          <span>Find & Replace</span>
          <button type="button" className="icon-button small" aria-label="Закрыть" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="commit-form">
          <label className="sheet-field">
            <span>Find</span>
            <input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              aria-label="Find text"
              autoFocus
            />
          </label>
          <label className="sheet-field">
            <span>Replace with</span>
            <input
              value={replacement}
              onChange={(event) => onReplacementChange(event.target.value)}
              aria-label="Replacement text"
            />
          </label>
          <p className="meta">
            {hasMatches ? `${currentMatch + 1} / ${matchCount}` : 'No matches'}
            {readOnly && hasMatches ? ' · Switch to Edit to replace' : ''}
          </p>
          <div className="sheet-actions find-actions">
            <button type="button" className="text-button" disabled={!hasMatches} onClick={onFindPrevious}>
              Prev
            </button>
            <button type="button" className="text-button" disabled={!hasMatches} onClick={onFindNext}>
              Next
            </button>
            <button type="button" className="text-button" disabled={readOnly || !hasMatches} onClick={onReplace}>
              Replace
            </button>
            <button
              type="button"
              className="text-button primary"
              disabled={readOnly || !hasMatches}
              onClick={onReplaceAll}
            >
              Replace all
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
