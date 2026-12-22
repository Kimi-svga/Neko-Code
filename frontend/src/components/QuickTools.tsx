import type { QuickToolAction, QuickToolItem } from '../lib/editorSettings'

export function QuickTools({
  items,
  onInsert,
  onAction,
}: {
  items: QuickToolItem[]
  onInsert: (text: string) => void
  onAction: (action: QuickToolAction) => void
}) {
  if (items.length === 0) return null

  return (
    <div className="quick-tools" role="toolbar" aria-label="QuickTools">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className="quick-tool"
          onClick={() => {
            if (item.insert !== undefined) onInsert(item.insert)
            else if (item.action) onAction(item.action)
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
