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
  LogOut,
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
import type { GitHubCommit } from './lib/api'
import { formatRelativeTime, shortSha } from './lib/format'
import { useGitHubData } from './lib/useGitHubData'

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

const themes = [
  { id: 'mocha', label: 'Catppuccin Mocha' },
  { id: 'latte', label: 'Catppuccin Latte' },
  { id: 'tokyo-night', label: 'Tokyo Night' },
  { id: 'nord', label: 'Nord' },
  { id: 'gruvbox', label: 'Gruvbox' },
  { id: 'one-dark', label: 'One Dark' },
  { id: 'dracula', label: 'Dracula' },
  { id: 'monokai', label: 'Monokai' },
] as const

type TabId = (typeof tabs)[number]['id']
type Theme = (typeof themes)[number]['id']
type GitHubData = ReturnType<typeof useGitHubData>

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

function LoginPanel() {
  return (
    <section className="card login-card">
      <div className="card-title">
        <GitHubIcon size={18} />
        <span>GitHub</span>
      </div>
      <h2>Войди через GitHub</h2>
      <p className="meta">Реальные репозитории, коммиты, PR и issues.</p>
      <GitHubLoginButton withLabel />
    </section>
  )
}

function StatusCard({ children }: { children: ReactNode }) {
  return (
    <section className="card wide">
      <p className="meta">{children}</p>
    </section>
  )
}

function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <section className="card wide error-card">
      <p className="meta">{message}</p>
      <button type="button" className="text-button" onClick={onRetry}>
        Повторить
      </button>
    </section>
  )
}

function CommitList({ commits }: { commits: GitHubCommit[] }) {
  if (commits.length === 0) {
    return <p className="meta">Нет коммитов</p>
  }

  return (
    <div className="commit-list">
      {commits.map((commit) => (
        <div className="commit-row" key={commit.sha}>
          <span className="hash">{shortSha(commit.sha)}</span>
          <span className="commit-message">{commit.commit.message.split('\n')[0]}</span>
          <span className="commit-time">{formatRelativeTime(commit.commit.author?.date)}</span>
        </div>
      ))}
    </div>
  )
}

function Dashboard({ onOpenProfile, data }: { onOpenProfile: () => void; data: GitHubData }) {
  const [command, setCommand] = useState('')
  const [hiddenCards, setHiddenCards] = useState<string[]>([])
  const commandRef = useRef<HTMLInputElement>(null)
  const { auth, repos, selectedRepo, commits, pulls, issues, loading, error, selectRepo, refresh } = data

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

  const latestCommit = commits[0]

  const renderContent = () => {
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
      return <ErrorCard message={error} onRetry={() => void refresh()} />
    }

    if (!selectedRepo) {
      return <StatusCard>Нет доступных репозиториев</StatusCard>
    }

    return (
      <>
        <label className="repo-picker">
          <GitBranch size={16} />
          <select
            aria-label="Репозиторий"
            value={selectedRepo.full_name}
            onChange={(event) => {
              const repo = repos.find((item) => item.full_name === event.target.value)
              if (repo) void selectRepo(repo)
            }}
          >
            {repos.map((repo) => (
              <option key={repo.id} value={repo.full_name}>
                {repo.full_name}
              </option>
            ))}
          </select>
        </label>

        <div className="bento">
          {isVisible('repo') && (
            <Card
              title={`${selectedRepo.full_name} / ${selectedRepo.default_branch}`}
              icon={GitBranch}
              className="wide"
              onClose={() => hideCard('repo')}
            >
              {latestCommit ? (
                <>
                  <h2>{latestCommit.commit.message.split('\n')[0]}</h2>
                  <p className="meta">
                    {shortSha(latestCommit.sha)} · {formatRelativeTime(latestCommit.commit.author?.date)}
                  </p>
                </>
              ) : (
                <h2>Нет коммитов</h2>
              )}
              <div className="repo-status">
                <span>PR {pulls.length}</span>
                <span>Issues: {issues.length}</span>
              </div>
            </Card>
          )}

          {isVisible('pr') && (
            <Card title="PR" icon={GitPullRequest} onClose={() => hideCard('pr')}>
              <p className="metric">{pulls.length}</p>
              <p className="metric-label">открытые</p>
            </Card>
          )}

          {isVisible('issues') && (
            <Card title="ISSUES" icon={Circle} onClose={() => hideCard('issues')}>
              <p className="metric">{issues.length}</p>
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
              <CommitList commits={commits} />
            </Card>
          )}
        </div>
      </>
    )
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
          {auth && !auth.authenticated && <GitHubLoginButton />}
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

      {renderContent()}
    </div>
  )
}

function Profile({
  theme,
  onThemeChange,
  data,
}: {
  theme: Theme
  onThemeChange: (theme: Theme) => void
  data: GitHubData
}) {
  const [soundsEnabled, setSoundsEnabled] = useState(false)
  const { auth, githubUser, loading, error, refresh, logout } = data

  if (loading && !auth) {
    return (
      <div className="screen">
        <header className="page-header">
          <h1>Профиль</h1>
        </header>
        <StatusCard>Загрузка профиля...</StatusCard>
      </div>
    )
  }

  if (!auth?.authenticated) {
    return (
      <div className="screen">
        <header className="page-header">
          <h1>Профиль</h1>
        </header>
        <LoginPanel />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="screen">
        <header className="page-header">
          <h1>Профиль</h1>
        </header>
        <StatusCard>Загрузка профиля...</StatusCard>
      </div>
    )
  }

  if (error || !githubUser) {
    return (
      <div className="screen">
        <header className="page-header">
          <h1>Профиль</h1>
        </header>
        <ErrorCard message={error ?? 'Профиль не найден'} onRetry={() => void refresh()} />
      </div>
    )
  }

  const user = githubUser
  const handle = user.login
  const displayName = user.name || handle
  const avatar = user.avatar_url || auth.user?.avatar
  const author = auth.meta
  const telegramHandle = author?.telegram.split('/').filter(Boolean).pop()

  return (
    <div className="screen">
      <header className="page-header">
        <h1>Профиль</h1>
        <button
          type="button"
          className="icon-button"
          aria-label="Выйти"
          title="Выйти"
          onClick={() => void logout()}
        >
          <LogOut size={20} />
        </button>
      </header>

      <section className="profile-identity">
        <div className="avatar">
          {avatar ? <img className="avatar-image" src={avatar} alt="" /> : <Cat size={32} />}
        </div>
        <div>
          <h2>{displayName}</h2>
          <p className="muted">@{handle}</p>
        </div>
      </section>

      <div className="stats">
        <div className="stat">
          <strong>{user.public_repos}</strong>
          <span>РЕПО</span>
        </div>
        <div className="stat">
          <strong>{user.followers}</strong>
          <span>ПОДПИСЧИКИ</span>
        </div>
        <div className="stat">
          <strong>{user.following}</strong>
          <span>ПОДПИСКИ</span>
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
              value={theme}
              onChange={(event) => onThemeChange(event.target.value as Theme)}
              aria-label="Тема"
            >
              {themes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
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
          href={user.html_url}
          target="_blank"
          rel="noreferrer"
        >
          <span className="setting-label">
            <GitHubIcon size={18} />
            GitHub
          </span>
          <span className="muted">@{handle}</span>
        </a>
      </section>

      {author && (
        <>
          <section className="author-card">
            <div className="author-identity">
              <div className="avatar small">
                <Cat size={24} />
              </div>
              <div>
                <h3>{author.author}</h3>
                <p className="muted">Author · Neko Code</p>
              </div>
            </div>
            <a
              className="telegram-button"
              href={author.telegram}
              target="_blank"
              rel="noreferrer"
            >
              <Send size={16} />
              @{telegramHandle}
            </a>
          </section>

          <a
            className="telegram-note"
            href={author.telegram}
            target="_blank"
            rel="noreferrer"
          >
            <Pin size={18} />
            <span>Больше новостей о проекте и авторе — в Telegram-канале</span>
          </a>
        </>
      )}
    </div>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = themes.find((item) => item.id === localStorage.getItem('neko-theme'))
    return savedTheme?.id ?? 'mocha'
  })
  const data = useGitHubData()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('neko-theme', theme)
  }, [theme])

  return (
    <main className="app">
      {activeTab === 'dashboard' && (
        <Dashboard onOpenProfile={() => setActiveTab('profile')} data={data} />
      )}

      {activeTab === 'profile' && (
        <Profile theme={theme} onThemeChange={setTheme} data={data} />
      )}

      {activeTab === 'code' && (
        <div className="screen">
          <header className="page-header">
            <h1>Код</h1>
          </header>
          <section className="card placeholder">
            <p className="muted">Раздел в разработке</p>
          </section>
        </div>
      )}

      {activeTab === 'commits' && (
        <div className="screen">
          <header className="page-header">
            <h1>Коммиты</h1>
          </header>
          {data.loading && !data.auth ? (
            <StatusCard>Загрузка...</StatusCard>
          ) : !data.auth ? (
            <LoginPanel />
          ) : data.loading ? (
            <StatusCard>Загрузка коммитов...</StatusCard>
          ) : data.error ? (
            <ErrorCard message={data.error} onRetry={() => void data.refresh()} />
          ) : !data.selectedRepo ? (
            <StatusCard>Нет доступных репозиториев</StatusCard>
          ) : (
            <Card
              title={`${data.selectedRepo.full_name} / ${data.selectedRepo.default_branch}`}
              icon={GitCommit}
              className="wide"
            >
              <CommitList commits={data.commits} />
            </Card>
          )}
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
