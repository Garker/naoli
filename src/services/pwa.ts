import { create } from 'zustand'

interface InstallEvent extends Event {
  prompt(): Promise<void>
}

interface AppStatus {
  offline: 'preparing' | 'ready' | 'failed' | 'unsupported'
  installPrompt?: InstallEvent
  installed: boolean
}

export const useAppStatus = create<AppStatus>(() => ({
  offline: import.meta.env.PROD && 'serviceWorker' in navigator ? 'preparing' : 'unsupported',
  installed:
    matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches ||
    ('standalone' in navigator && navigator.standalone === true),
}))

export async function prepareOffline() {
  if (useAppStatus.getState().offline === 'unsupported') return
  useAppStatus.setState({ offline: 'preparing' })
  try {
    const registration = await navigator.serviceWorker.register(
      import.meta.env.BASE_URL + 'sw.js',
      {
        updateViaCache: 'none',
      },
    )
    if (!registration.active && registration.installing) {
      const worker = registration.installing
      worker.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !registration.active) {
          useAppStatus.setState({ offline: 'failed' })
        }
      })
    }
    await navigator.serviceWorker.ready
    useAppStatus.setState({ offline: 'ready' })
  } catch {
    useAppStatus.setState({ offline: 'failed' })
  }
}

export function initPwa() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    useAppStatus.setState({ installPrompt: event as InstallEvent })
  })
  window.addEventListener('appinstalled', () => {
    useAppStatus.setState({ installed: true, installPrompt: undefined })
  })
  void prepareOffline()
}
