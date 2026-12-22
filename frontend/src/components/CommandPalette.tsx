import {
  ArrowDown,
  ArrowUp,
  GitBranch,
  GitCommit,
  GitPullRequest,
  Play,
  Terminal,
  X,
  type LucideIcon,
} from 'lucide-react'

const commands: { id: string; label: string; icon: LucideIcon }[] = [
  { id: 'commit', label: 'commit', icon: GitCommit },
  { id: 'push', label: 'push', icon: ArrowUp },
  { id: 'pull', label: 'pull', icon: ArrowDown },
  { id: 'pr', label: 'pr', icon: GitPullRequest },
  { id: 'branch', label: 'branch', icon: GitBranch },
  { id: 'run', label: 'run', icon: Play },
  { id: 'terminal', label: 'terminal', icon: Terminal },
]

export function CommandPalette({
  open,
  onClose,
  onSelect,
}: {
  open: boolean
  onClose: () => void
  onSelect: (command: string) => void
}) {
  if (!open) return null

  return (
    <div className="command-backdrop" onClick={onClose}>
      <div className="command-sheet glass" onClick={(event) => event.stopPropagation()}>
        <div className="command-sheet-header">
          <span>Commands</span>
          <button type="button" className="icon-button small" aria-label="Закрыть" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="command-list">
          {commands.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className="command-item" onClick={() => onSelect(label)}>
              <span>{label}</span>
              <Icon size={16} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
