import { Bell, ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'

import type { Repository } from '../lib/api'
import {
  getPushRepository,
  isPushSupported,
  sendTestPush,
  subscribeToPush,
  unsubscribeFromPush,
} from '../lib/pwa'

type PushSettingsProps = {
  repos: Repository[]
  selectedRepo: Repository | null
}

export function PushSettings({ repos, selectedRepo }: PushSettingsProps) {
  const [repo, setRepo] = useState(() => {
    const savedRepo = getPushRepository()
    if (savedRepo && repos.some((item) => item.full_name === savedRepo)) return savedRepo
    return selectedRepo?.full_name ?? repos[0]?.full_name ?? ''
  })
  const [enabled, setEnabled] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const supported = isPushSupported()

  useEffect(() => {
    if (selectedRepo) setRepo(selectedRepo.full_name)
  }, [selectedRepo])

  useEffect(() => {
    if (!isPushSupported()) return
    let active = true

    const checkSubscription = async () => {
      try {
        const registration = await navigator.serviceWorker.ready
        const subscription = await registration.pushManager.getSubscription()
        if (active) setEnabled(Boolean(subscription))
      } catch {
        if (active) setEnabled(false)
      }
    }

    void checkSubscription()
    return () => {
      active = false
    }
  }, [])

  const run = async (action: () => Promise<void>, successMessage: string) => {
    setBusy(true)
    setMessage(null)
    try {
      await action()
      setMessage(successMessage)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Push request failed')
    } finally {
      setBusy(false)
    }
  }

  const toggle = () => {
    if (enabled) {
      void run(async () => {
        await unsubscribeFromPush()
        setEnabled(false)
      }, 'Push выключен')
      return
    }

    if (!repo) {
      setMessage('Выбери репозиторий')
      return
    }
    void run(async () => {
      await subscribeToPush(repo)
      setEnabled(true)
    }, 'Push включён')
  }

  return (
    <section className="settings push-settings">
      <h2 className="section-title">Push-уведомления</h2>
      <label className="setting-row">
        <span className="setting-label">
          <Bell size={18} />
          Репозиторий
        </span>
        <span className="select-wrap">
          <select
            value={repo}
            onChange={(event) => setRepo(event.target.value)}
            aria-label="Репозиторий для push"
            disabled={!repos.length || busy}
          >
            {repos.map((item) => (
              <option key={item.id} value={item.full_name}>
                {item.full_name}
              </option>
            ))}
          </select>
          <ChevronDown size={16} />
        </span>
      </label>

      <div className="setting-row">
        <span className="setting-label">{enabled ? 'Включены' : 'Выключены'}</span>
        <button
          type="button"
          className="text-button"
          disabled={busy || !supported || !repo}
          onClick={toggle}
        >
          {enabled ? 'Выключить' : 'Включить'}
        </button>
      </div>

      {message && <p className="meta">{message}</p>}

      <div className="setting-row">
        <span className="setting-label">Проверка</span>
        <button
          type="button"
          className="text-button"
          disabled={busy || !enabled}
          onClick={() => void run(sendTestPush, 'Тестовое уведомление отправлено')}
        >
          Тест
        </button>
      </div>

      {!supported && <p className="meta">Push не поддерживается этим браузером.</p>}
    </section>
  )
}
