import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Cat,
  ChevronDown,
  Circle,
  Code,
  GitBranch,
  GitCommit,
  GitPullRequest,
  LayoutGrid,
  List,
  Palette,
  Pin,
  Plus,
  Search,
  Send,
  User,
  Volume2,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react'

import { GitHubIcon, GitHubLoginButton } from './components/github'

const tabs = [
  { id: 'dashboard', label: 'Дашборд', icon: LayoutGrid },
  { id: 'code', label: 'Код', icon: Code },
  { id: 'commits', label: 'Коммиты', icon: GitCommit },
  { id: 'profile', label: 'Профиль', icon: User },
] as const

const quickActions = [
  { label: 'Commit', icon: GitCommit },
  { label: 'Push', icon: ArrowUp },
  { label: 'Pull', icon: ArrowDown },
  { label: 'Branch', icon: GitBranch },
] as const

const commits = [
  { hash: 'a1b2c3d', message: 'feat: catppuccin theme', time: '2 мин назад' },
  { hash: 'e4f5g6h', message: 'fix: bento grid gap', time: '1 час назад' },
  { hash: '17j8k9i', message: 'chore: update deps', time: '3 часа назад' },
]

type TabId = (typeof tabs)[number]['id']
type Theme = 'mocha' | 'latte'

type CardProps = {
  title: string
  icon: LucideIcon
  children: ReactNode
  className?: string
  onClose?: () => void
}

function Card({ title, icon: Icon, children, className = '', onClose }: CardProps) {
  return (
    <section className={`card ${className}`}>
      <div className="card-header">
        <div className="card-title">
          <Icon size={16} />
          <span>{title}</span>
        </div>
        {onClose && (
          <button
            type="button"
            className="icon-button small"
            aria-label={`Скрыть ${title}`}
            onClick={onClose}
          >
            <X size={16} />
          </button>
        )}
      </div>
      {children}
    </section>
  )
}

function Dashboard({ onOpenProfile }: { onOpenProfile: () => void }) {
  const [command, setCommand] = useState('')
  const [hiddenCards, setHiddenCards] = useState<string[]>([])
  const commandRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        commandRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const hideCard = (id: string) => {
    setHiddenCards((current) => [...current, id])
  }

  const isVisible = (id: string) => !hiddenCards.includes(id)

  const runCommand = (value: string) => {
    setCommand(value)
    commandRef.current?.focus()
  }

  return (
    <div className="screen">
      <header className="topbar">
        <div className="brand">
          <Cat size={24} />
          <span>Neko Code</span>
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className="icon-button"
            aria-label="Новая команда"
            onClick={() => commandRef.current?.focus()}
          >
            <Plus size={20} />
          </button>
          <GitHubLoginButton />
          <button
            type="button"
            className="icon-button"
            aria-label="Открыть профиль"
            onClick={onOpenProfile}
          >
            <User size={20} />
          </button>
        </div>
      </header>

      <label className="command">
        <Search size={18} />
        <input
          ref={commandRef}
          value={command}
          onChange={(event) => setCommand(event.target.value)}
          placeholder="commit, push, review, terminal..."
          aria-label="Командная строка"
        />
        <kbd>⌘K</kbd>
      </label>

      <div className="bento">
        {isVisible('repo') && (
          <Card
            title="NEKO-CODE / MAIN"
            icon={GitBranch}
            className="wide"
            onClose={() => hideCard('repo')}
          >
            <h2>feat: catppuccin theme</h2>
            <p className="meta">a1b2c3d · 2 мин назад</p>
            <div className="repo-status">
              <span className="status-line">
                <span className="status-dot" />
                CI passing
              </span>
              <span>PR 2</span>
              <span>Issues: 4</span>
            </div>
          </Card>
        )}

        {isVisible('pr') && (
          <Card title="PR" icon={GitPullRequest} onClose={() => hideCard('pr')}>
            <p className="metric">2</p>
            <p className="metric-label">открытые</p>
          </Card>
        )}

        {isVisible('issues') && (
          <Card title="ISSUES" icon={Circle} onClose={() => hideCard('issues')}>
            <p className="metric">4</p>
            <p className="metric-label">требуют внимания</p>
          </Card>
        )}

        {isVisible('quick') && (
          <Card
            title="БЫСТРЫЕ ДЕЙСТВИЯ"
            icon={Zap}
            className="wide"
            onClose={() => hideCard('quick')}
          >
            <div className="quick-actions">
              {quickActions.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  className="quick-action"
                  onClick={() => runCommand(`${label} `)}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </Card>
        )}

        {isVisible('commits') && (
          <Card
            title="ПОСЛЕДНИЕ КОММИТЫ"
            icon={GitCommit}
            className="wide"
            onClose={() => hideCard('commits')}
          >
            <div className="commit-list">
              {commits.map((commit) => (
                <div className="commit-row" key={commit.hash}>
                  <span className="hash">{commit.hash}</span>
                  <span className="commit-message">{commit.message}</span>
                  <span className="commit-time">{commit.time}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {isVisible('agent') && (
          <Card
            title="ЗАДАЧИ АГЕНТА"
            icon={List}
            className="wide"
            onClose={() => hideCard('agent')}
          >
            <p className="meta">Все задачи выполнены</p>
          </Card>
        )}
      </div>
    </div>
  )
}

function Profile({
  theme,
  onThemeChange,
}: {
  theme: Theme
  onThemeChange: (theme: Theme) => void
}) {
  const [soundsEnabled, setSoundsEnabled] = useState(false)

  return (
    <div className="screen">
      <header className="page-header">
        <h1>Профиль</h1>
        <GitHubLoginButton />
      </header>

      <section className="profile-identity">
        <div className="avatar">
          <Cat size={32} />
        </div>
        <div>
          <h2>Kimi-svga</h2>
          <p className="muted">@neko_dev</p>
        </div>
      </section>

      <div className="stats">
        <div className="stat">
          <strong>12</strong>
          <span>РЕПО</span>
        </div>
        <div className="stat">
          <strong>248</strong>
          <span>КОММИТОВ</span>
        </div>
        <div className="stat">
          <strong>7</strong>
          <span>STREAK</span>
        </div>
      </div>

      <section className="settings">
        <label className="setting-row">
          <span className="setting-label">
            <Palette size={18} />
            Тема
          </span>
          <span className="select-wrap">
            <select
              value={theme === 'mocha' ? 'Catppuccin Mocha' : 'Catppuccin Latte'}
              onChange={(event) =>
                onThemeChange(event.target.value === 'Catppuccin Latte' ? 'latte' : 'mocha')
              }
              aria-label="Тема"
            >
              <option>Catppuccin Mocha</option>
              <option>Catppuccin Latte</option>
            </select>
            <ChevronDown size={16} />
          </span>
        </label>

        <div className="setting-row">
          <span className="setting-label">
            <Volume2 size={18} />
            Neko sounds
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={soundsEnabled}
            aria-label="Neko sounds"
            className={soundsEnabled ? 'switch on' : 'switch'}
            onClick={() => setSoundsEnabled((current) => !current)}
          >
            <span />
          </button>
        </div>

        <a
          className="setting-row"
          href="https://github.com/Kimi-svga"
          target="_blank"
          rel="noreferrer"
        >
          <span className="setting-label">
            <GitHubIcon size={18} />
            GitHub
          </span>
          <span className="muted">@Kimi-svga</span>
        </a>
      </section>

      <section className="author-card">
        <div className="author-identity">
          <div className="avatar small">
            <Cat size={24} />
          </div>
          <div>
            <h3>Kimi-svga</h3>
            <p className="muted">Author · Neko Code</p>
          </div>
        </div>
        <a
          className="telegram-button"
          href="https://t.me/P4Devl"
          target="_blank"
          rel="noreferrer"
        >
          <Send size={16} />
          @P4Devl
        </a>
      </section>

      <a
        className="telegram-note"
        href="https://t.me/P4Devl"
        target="_blank"
        rel="noreferrer"
      >
        <Pin size={18} />
        <span>Больше новостей о проекте и авторе — в Telegram-канале</span>
      </a>
    </div>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const [theme, setTheme] = useState<Theme>('mocha')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <main className="app">
      {activeTab === 'dashboard' && (
        <Dashboard onOpenProfile={() => setActiveTab('profile')} />
      )}

      {activeTab === 'profile' && (
        <Profile theme={theme} onThemeChange={setTheme} />
      )}

      {(activeTab === 'code' || activeTab === 'commits') && (
        <div className="screen">
          <header className="page-header">
            <h1>{activeTab === 'code' ? 'Код' : 'Коммиты'}</h1>
          </header>
          <section className="card placeholder">
            <p className="muted">Раздел в разработке</p>
          </section>
        </div>
      )}

      <nav className="tabbar" aria-label="Основная навигация">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={id === activeTab ? 'tab active' : 'tab'}
            aria-pressed={id === activeTab}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </main>
  )
}

export default App
