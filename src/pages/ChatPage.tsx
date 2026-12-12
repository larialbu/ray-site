import { useEffect, useMemo, useRef, useState } from 'react'
import { Feather, Send, Trash2 } from 'lucide-react'
import { ChatMessage } from '../types'
import { getPartnerName } from '../services/chatApi'

interface ChatPageProps {
  messages: ChatMessage[]
  currentUserId: string
  currentUserName: string
  realtimeConnected: boolean
  partnerTypingName: string | null
  onSendMessage: (body: string) => Promise<void>
  onDeleteMessage: (id: string) => Promise<void>
  onTyping: () => void
}

function formatMessageTime(iso: string): string {
  const dt = new Date(iso)
  return dt.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatDayLabel(iso: string): string {
  const dt = new Date(iso)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()

  if (sameDay(dt, today)) return 'Hoje'
  if (sameDay(dt, yesterday)) return 'Ontem'

  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
  }).format(dt)
}

export function ChatPage({
  messages,
  currentUserId,
  currentUserName,
  realtimeConnected,
  partnerTypingName,
  onSendMessage,
  onDeleteMessage,
  onTyping,
}: ChatPageProps) {
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const lastTypingEmitRef = useRef(0)

  const partnerName = getPartnerName(currentUserName)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, partnerTypingName])

  const groupedMessages = useMemo(() => {
    const groups: { dayKey: string; label: string; items: ChatMessage[] }[] = []
    for (const msg of messages) {
      const dt = new Date(msg.created_at)
      const dayKey = `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`
      const last = groups[groups.length - 1]
      if (last && last.dayKey === dayKey) {
        last.items.push(msg)
      } else {
        groups.push({
          dayKey,
          label: formatDayLabel(msg.created_at),
          items: [msg],
        })
      }
    }
    return groups
  }, [messages])

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed || sending) return
    setSending(true)
    setDraft('')
    try {
      await onSendMessage(trimmed)
    } finally {
      setSending(false)
    }
  }

  const handleDraftChange = (value: string) => {
    setDraft(value)
    const now = Date.now()
    if (value.trim() && now - lastTypingEmitRef.current > 1800) {
      lastTypingEmitRef.current = now
      onTyping()
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-4xl flex-col px-4 py-5 sm:px-8 sm:py-7">
      {/* Quiet Disguised Notebook Header */}
      <header className="flex items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <h1 className="font-serif-book text-3xl text-[var(--ink)] sm:text-4xl">
            Bilhetes
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            Caderno de recados com{' '}
            <span className="font-medium text-[var(--ink)]">{partnerName}</span>
          </p>
        </div>

        <span
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-sheet)] px-3 py-1 text-[11px] text-[var(--ink-muted)]"
          title="Mensagens chegam automaticamente sem precisar atualizar a página"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              realtimeConnected ? 'bg-[var(--sage)]' : 'bg-[#c59b5f]'
            }`}
          />
          <span>{realtimeConnected ? 'Ao vivo' : 'Conectando...'}</span>
        </span>
      </header>

      {/* Correspondence Stream */}
      <div className="my-4 flex-1 overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)]/75 px-4 py-5 sm:px-6">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--sage-soft)] text-[var(--sage)]">
              <Feather className="h-5 w-5" strokeWidth={1.5} />
            </span>
            <p className="mt-3 font-serif-book text-xl text-[var(--ink)]">
              Nenhum bilhete ainda por aqui.
            </p>
            <p className="mt-1 max-w-xs text-sm text-[var(--ink-muted)]">
              Deixe um recadinho para {partnerName} — ele aparece na hora, sem
              precisar atualizar a tela.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedMessages.map((group) => (
              <div key={group.dayKey} className="space-y-3">
                <div className="flex items-center justify-center">
                  <span className="rounded-full bg-[var(--bg-linen)] px-3 py-0.5 text-[11px] text-[var(--ink-muted)]">
                    {group.label}
                  </span>
                </div>

                {group.items.map((msg) => {
                  const isMine = msg.sender_id === currentUserId
                  return (
                    <div
                      key={msg.id}
                      className={`group flex items-end gap-2 ${
                        isMine ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {isMine && (
                        <button
                          type="button"
                          onClick={() => onDeleteMessage(msg.id)}
                          className="mb-1 inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--ink-muted)] opacity-0 transition-opacity hover:bg-[var(--bg-linen)] hover:text-[#9c4a40] group-hover:opacity-100"
                          title="Apagar bilhete"
                          aria-label="Apagar bilhete"
                        >
                          <Trash2 className="h-3 w-3" strokeWidth={1.6} />
                        </button>
                      )}

                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 sm:max-w-[70%] ${
                          isMine
                            ? 'rounded-br-sm bg-[var(--sage-soft)] text-[var(--ink)]'
                            : 'rounded-bl-sm border border-[var(--line)] bg-[var(--bg-sheet)] text-[var(--ink)]'
                        }`}
                      >
                        <div className="mb-0.5 flex items-baseline justify-between gap-4">
                          <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                            {isMine ? 'Você' : msg.sender_name || partnerName}
                          </span>
                          <span className="text-[10px] tabular-nums text-[var(--ink-muted)]">
                            {formatMessageTime(msg.created_at)}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--ink)]">
                          {msg.body}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}

            {partnerTypingName && (
              <div className="flex items-center gap-2 text-xs italic text-[var(--ink-muted)]">
                <span className="font-serif-book text-sm">
                  {partnerTypingName} está escrevendo um bilhete...
                </span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Quiet Composer */}
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2.5 rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-2.5"
      >
        <textarea
          rows={1}
          value={draft}
          onChange={(e) => handleDraftChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              void handleSubmit()
            }
          }}
          placeholder={`Escrever um bilhete para ${partnerName}...`}
          className="max-h-28 flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--sage)] text-[#F9F7F2] transition-opacity hover:opacity-90 disabled:opacity-45"
          aria-label="Enviar bilhete"
          title="Enviar bilhete"
        >
          <Send className="h-4 w-4" strokeWidth={1.7} />
        </button>
      </form>
    </div>
  )
}
