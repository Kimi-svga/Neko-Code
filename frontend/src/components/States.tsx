import type { ReactNode } from 'react'

import { GitHubIcon, GitHubLoginButton } from './github'

export function LoginPanel() {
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

export function StatusCard({ children }: { children: ReactNode }) {
  return (
    <section className="card wide">
      <p className="meta">{children}</p>
    </section>
  )
}

export function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <section className="card wide error-card">
      <p className="meta">{message}</p>
      <button type="button" className="text-button" onClick={onRetry}>
        Повторить
      </button>
    </section>
  )
}
