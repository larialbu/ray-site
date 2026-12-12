import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { ChatMessage } from '../types'

const LOCAL_CHAT_KEY = 'ray_chat_messages_v1'

export function inferSenderName(
  email?: string | null,
  metadataName?: string | null
): string {
  if (metadataName && metadataName.trim()) return metadataName.trim()
  if (!email) return 'Lari'
  const localPart = (email.split('@')[0] || '').toLowerCase()
  if (localPart.includes('ray')) return 'Ray'
  if (localPart.includes('lari')) return 'Lari'
  return localPart
    ? localPart.charAt(0).toUpperCase() + localPart.slice(1)
    : 'Você'
}

export function getPartnerName(myName: string): string {
  const lower = myName.toLowerCase()
  if (lower === 'lari') return 'Ray'
  if (lower === 'ray') return 'Lari'
  return 'Ray'
}

function readLocalMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(LOCAL_CHAT_KEY)
    return raw ? (JSON.parse(raw) as ChatMessage[]) : []
  } catch {
    return []
  }
}

function writeLocalMessages(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(LOCAL_CHAT_KEY, JSON.stringify(messages))
  } catch {
    // ignore
  }
}

export const chatApi = {
  async list(): Promise<ChatMessage[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(300)
      if (!error && data) return data as ChatMessage[]
    }
    return readLocalMessages()
  },

  async send(input: {
    sender_id: string
    sender_email: string
    sender_name: string
    body: string
  }): Promise<ChatMessage | null> {
    const text = input.body.trim()
    if (!text) return null

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          sender_id: input.sender_id,
          sender_email: input.sender_email,
          sender_name: input.sender_name,
          body: text,
        })
        .select()
        .single()
      if (!error && data) return data as ChatMessage
      return null
    }

    const created: ChatMessage = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      sender_id: input.sender_id,
      sender_email: input.sender_email,
      sender_name: input.sender_name,
      body: text,
      created_at: new Date().toISOString(),
    }
    const next = [...readLocalMessages(), created]
    writeLocalMessages(next)
    return created
  },

  async remove(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('chat_messages').delete().eq('id', id)
      return
    }
    const next = readLocalMessages().filter((m) => m.id !== id)
    writeLocalMessages(next)
  },

  subscribe(handlers: {
    onInsert: (msg: ChatMessage) => void
    onDelete: (id: string) => void
    onTyping?: (payload: { sender_id: string; sender_name: string }) => void
    onStatusChange?: (connected: boolean) => void
  }): {
    unsubscribe: () => void
    sendTyping: (sender_id: string, sender_name: string) => void
  } {
    if (isSupabaseConfigured && supabase) {
      const channel = supabase
        .channel('bilhetes-realtime', {
          config: { broadcast: { self: false } },
        })
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'chat_messages',
          },
          (payload) => {
            if (payload.new) {
              handlers.onInsert(payload.new as ChatMessage)
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'DELETE',
            schema: 'public',
            table: 'chat_messages',
          },
          (payload) => {
            const oldRow = payload.old as { id?: string } | undefined
            if (oldRow?.id) {
              handlers.onDelete(oldRow.id)
            }
          }
        )
        .on('broadcast', { event: 'typing' }, (payload) => {
          const data = payload.payload as
            | { sender_id: string; sender_name: string }
            | undefined
          if (data) handlers.onTyping?.(data)
        })
        .subscribe((status) => {
          handlers.onStatusChange?.(status === 'SUBSCRIBED')
        })

      return {
        unsubscribe: () => {
          void supabase?.removeChannel(channel)
        },
        sendTyping: (sender_id: string, sender_name: string) => {
          void channel.send({
            type: 'broadcast',
            event: 'typing',
            payload: { sender_id, sender_name },
          })
        },
      }
    }

    // Local fallback: live sync across tabs via storage event
    handlers.onStatusChange?.(true)
    const onStorage = (e: StorageEvent) => {
      if (e.key !== LOCAL_CHAT_KEY || !e.newValue) return
      try {
        const latest = JSON.parse(e.newValue) as ChatMessage[]
        const last = latest[latest.length - 1]
        if (last) handlers.onInsert(last)
      } catch {
        // ignore
      }
    }
    window.addEventListener('storage', onStorage)

    return {
      unsubscribe: () => window.removeEventListener('storage', onStorage),
      sendTyping: () => {},
    }
  },
}
