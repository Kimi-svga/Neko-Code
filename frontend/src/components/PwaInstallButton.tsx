import { Download } from 'lucide-react'
import { useEffect, useState } from 'react'

import type { BeforeInstallPromptEvent } from '../lib/pwa'

export function PwaInstallButton() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
    }
    const handleInstalled = () => setInstallPrompt(null)

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  if (!installPrompt) return null

  const install = async () => {
    try {
      await installPrompt.prompt()
      await installPrompt.userChoice
    } catch {
      return
    } finally {
      setInstallPrompt(null)
    }
  }

  return (
    <button
      type="button"
      className="icon-button"
      aria-label="Установить NekoDev"
      title="Установить NekoDev"
      onClick={() => void install()}
    >
      <Download size={20} />
    </button>
  )
}
