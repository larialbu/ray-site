import { useEffect } from 'react'
import { Sparkles, X } from 'lucide-react'

export interface WhisperMessage {
  id: number
  title?: string
  text: string
}

interface WhisperToastProps {
  message: WhisperMessage | null
  onDismiss: () => void
}

export function WhisperToast({ message, onDismiss }: WhisperToastProps) {
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(onDismiss, 4600)
    return () => window.clearTimeout(timer)
  }, [message, onDismiss])

  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto fixed bottom-5 right-5 z-50 max-w-xs animate-[page-enter_260ms_cubic-bezier(0.22,1,0.36,1)] rounded-2xl border border-[var(--line-strong)] bg-[var(--bg-sheet)]/95 px-4 py-3.5 shadow-[0_12px_32px_rgba(36,33,30,0.1)] backdrop-blur-sm"
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--sage-soft)] text-[var(--sage)]">
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
        </span>
        <div className="min-w-0 flex-1">
          {message.title && (
            <p className="text-[11px] font-medium text-[var(--sage)]">
              {message.title}
            </p>
          )}
          <p className="font-serif-book text-[15px] leading-snug text-[var(--ink)]">
            {message.text}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-[var(--ink-muted)] hover:text-[var(--ink)]"
          aria-label="Fechar recado"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  )
}
