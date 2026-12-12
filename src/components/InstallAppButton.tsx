import { useEffect, useState } from 'react'
import { Download, Share, X } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface InstallAppButtonProps {
  collapsed: boolean
}

export function InstallAppButton({ collapsed }: InstallAppButtonProps) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [showIOSGuide, setShowIOSGuide] = useState(false)

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true
    if (standalone) {
      setIsInstalled(true)
      return
    }

    const ua = window.navigator.userAgent.toLowerCase()
    setIsIOS(/iphone|ipad|ipod/.test(ua))

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    const onAppInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [])

  if (isInstalled || (!deferredPrompt && !isIOS)) return null

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      if (choice.outcome === 'accepted') {
        setIsInstalled(true)
      }
      setDeferredPrompt(null)
    } else if (isIOS) {
      setShowIOSGuide(true)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title={collapsed ? 'Instalar app' : undefined}
        className={`mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-[var(--sage)] transition-colors hover:bg-[var(--sage-soft)]/70 ${
          collapsed ? 'justify-center' : ''
        }`}
      >
        <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
        {!collapsed && <span>Instalar app</span>}
      </button>

      {showIOSGuide && (
        <div
          onClick={() => setShowIOSGuide(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24211e]/35 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--bg-paper)] p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-book text-2xl text-[var(--ink)]">
                Instalar no iPhone
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-linen)]"
                aria-label="Fechar"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>
            <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[var(--ink-soft)]">
              <li className="flex items-start gap-2">
                <span className="font-medium text-[var(--sage)]">1.</span>
                <span>
                  Toque no botão{' '}
                  <span className="inline-flex items-center gap-1 font-medium text-[var(--ink)]">
                    Compartilhar <Share className="h-3.5 w-3.5" />
                  </span>{' '}
                  na barra do Safari.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-medium text-[var(--sage)]">2.</span>
                <span>
                  Role e toque em{' '}
                  <strong className="font-medium text-[var(--ink)]">
                    Adicionar à Tela de Início
                  </strong>
                  .
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-medium text-[var(--sage)]">3.</span>
                <span>
                  Pronto! O <strong>Cantinho da Ray</strong> vai abrir em tela
                  cheia como um app.
                </span>
              </li>
            </ol>
          </div>
        </div>
      )}
    </>
  )
}
