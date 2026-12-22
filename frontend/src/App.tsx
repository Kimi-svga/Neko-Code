import { useState } from 'react'

const tabs = ['Dashboard', 'Editor', 'Commits', 'Profile'] as const

type Tab = (typeof tabs)[number]

const modules = [
  { title: 'Repository', value: 'Kimi-svga/Neko-Code' },
  { title: 'Branch', value: 'main' },
  { title: 'Pull requests', value: '0 open' },
  { title: 'Agent', value: 'Ready' },
]

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('Dashboard')

  return (
    <main className="app">
      <header className="header">
        <div>
          <p className="eyebrow">Neko Code</p>
          <h1>Developer cockpit</h1>
        </div>
        <span className="status">
          <span className="status-dot" />
          Online
        </span>
      </header>

      {activeTab === 'Dashboard' ? (
        <section className="bento" aria-label="Dashboard modules">
          {modules.map((module) => (
            <article className="tile" key={module.title}>
              <p className="label">{module.title}</p>
              <p className="value">{module.value}</p>
            </article>
          ))}
        </section>
      ) : (
        <section className="tile empty">
          <p className="label">{activeTab}</p>
          <p className="value">Coming soon</p>
        </section>
      )}

      <nav className="tabbar" aria-label="Primary navigation">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={tab === activeTab ? 'tab active' : 'tab'}
            aria-pressed={tab === activeTab}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>
    </main>
  )
}

export default App
