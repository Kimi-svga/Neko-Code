import { apiFetch } from './api'

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
}

type PushConfig = {
  enabled: boolean
  publicKey: string
}

const PUSH_REPO_KEY = 'neko-push-repo'

export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

  void navigator.serviceWorker.register('/sw.js').catch(() => undefined)
}

export function isPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  )
}

export function getPushRepository(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem(PUSH_REPO_KEY)
  } catch {
    return null
  }
}

function savePushRepository(repo: string | null): void {
  try {
    if (repo) {
      localStorage.setItem(PUSH_REPO_KEY, repo)
    } else {
      localStorage.removeItem(PUSH_REPO_KEY)
    }
  } catch {
    return
  }
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)))
}

export async function subscribeToPush(repo: string): Promise<void> {
  if (!isPushSupported()) throw new Error('Push is not supported')

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') throw new Error('Notification permission was not granted')

  const config = await apiFetch<PushConfig>('/api/push/config')
  if (!config.enabled || !config.publicKey) throw new Error('Push is not configured')

  const registration = await navigator.serviceWorker.ready
  const currentSubscription = await registration.pushManager.getSubscription()
  const subscription = currentSubscription ?? (await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(config.publicKey),
  }))
  const json = subscription.toJSON()
  const endpoint = json.endpoint
  const p256dh = json.keys?.p256dh
  const auth = json.keys?.auth
  if (!endpoint || !p256dh || !auth) throw new Error('Invalid push subscription')

  await apiFetch('/api/push/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      endpoint,
      keys: { p256dh, auth },
      repo,
    }),
  })
  savePushRepository(repo)
}

export async function unsubscribeFromPush(): Promise<void> {
  if (!isPushSupported()) return

  const registration = await navigator.serviceWorker.ready
  const subscription = await registration.pushManager.getSubscription()
  if (subscription) {
    await apiFetch('/api/push/unsubscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    })
    await subscription.unsubscribe()
  }
  savePushRepository(null)
}

export async function sendTestPush(): Promise<void> {
  await apiFetch('/api/push/test', { method: 'POST' })
}
