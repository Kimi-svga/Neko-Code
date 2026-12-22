import { ChevronDown, X } from 'lucide-react'

import {
  quickToolItems,
  type EditorSettings,
} from '../lib/editorSettings'

const fontSizes = [12, 13, 14, 16, 18, 20]
const tabSizes = [2, 4, 8]

export function EditorSettingsSheet({
  open,
  settings,
  onChange,
  onClose,
}: {
  open: boolean
  settings: EditorSettings
  onChange: (settings: EditorSettings) => void
  onClose: () => void
}) {
  if (!open) return null

  return (
    <div className="command-backdrop" onClick={onClose}>
      <div
        className="command-sheet glass"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-label="Настройки редактора"
      >
        <div className="command-sheet-header">
          <span>Editor settings</span>
          <button type="button" className="icon-button small" aria-label="Закрыть" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="editor-settings">
          <label className="setting-row">
            <span className="setting-label">Font size</span>
            <span className="select-wrap">
              <select
                aria-label="Font size"
                value={settings.fontSize}
                onChange={(event) => onChange({ ...settings, fontSize: Number(event.target.value) })}
              >
                {fontSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
            </span>
          </label>

          <label className="setting-row">
            <span className="setting-label">Tab size</span>
            <span className="select-wrap">
              <select
                aria-label="Tab size"
                value={settings.tabSize}
                onChange={(event) => onChange({ ...settings, tabSize: Number(event.target.value) })}
              >
                {tabSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
            </span>
          </label>

          <div className="setting-row">
            <span className="setting-label">Word wrap</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.wordWrap}
              aria-label="Word wrap"
              className={settings.wordWrap ? 'switch on' : 'switch'}
              onClick={() => onChange({ ...settings, wordWrap: !settings.wordWrap })}
            >
              <span />
            </button>
          </div>

          <div className="setting-row">
            <span className="setting-label">Minimap</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.minimap}
              aria-label="Minimap"
              className={settings.minimap ? 'switch on' : 'switch'}
              onClick={() => onChange({ ...settings, minimap: !settings.minimap })}
            >
              <span />
            </button>
          </div>

          <div className="setting-row">
            <span className="setting-label">Line numbers</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.lineNumbers}
              aria-label="Line numbers"
              className={settings.lineNumbers ? 'switch on' : 'switch'}
              onClick={() => onChange({ ...settings, lineNumbers: !settings.lineNumbers })}
            >
              <span />
            </button>
          </div>

          <div className="setting-row">
            <span className="setting-label">QuickTools</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.quickTools}
              aria-label="QuickTools"
              className={settings.quickTools ? 'switch on' : 'switch'}
              onClick={() => onChange({ ...settings, quickTools: !settings.quickTools })}
            >
              <span />
            </button>
          </div>

          <div className="quick-tool-options" aria-label="QuickTools items">
            {quickToolItems.map((item) => {
              const checked = settings.quickToolsItems.includes(item.id)
              return (
                <label key={item.id} className="quick-tool-option">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange({
                        ...settings,
                        quickToolsItems: checked
                          ? settings.quickToolsItems.filter((id) => id !== item.id)
                          : [...settings.quickToolsItems, item.id],
                      })
                    }
                  />
                  <span>{item.label}</span>
                </label>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
