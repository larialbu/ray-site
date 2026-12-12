import { useState } from 'react'
import { X } from 'lucide-react'
import { CustomSectionTemplate } from '../types'
import { SECTION_ICONS } from './Sidebar'

interface NewSectionModalProps {
  open: boolean
  onClose: () => void
  onCreate: (data: {
    name: string
    icon: string
    template: CustomSectionTemplate
  }) => Promise<void>
}

const TEMPLATES: {
  id: CustomSectionTemplate
  label: string
  description: string
}[] = [
  {
    id: 'notes',
    label: 'Notas & Pensamentos',
    description: 'Páginas livres para citações, diário ou resenhas.',
  },
  {
    id: 'checklist',
    label: 'Lista / Desejos',
    description: 'Livros para comprar, filmes, receitas ou planos.',
  },
  {
    id: 'gallery',
    label: 'Galeria de Fotos',
    description: 'Álbum visual com fotos e legendas.',
  },
]

const ICON_KEYS = Object.keys(SECTION_ICONS)

export function NewSectionModal({
  open,
  onClose,
  onCreate,
}: NewSectionModalProps) {
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('feather')
  const [template, setTemplate] = useState<CustomSectionTemplate>('notes')
  const [saving, setSaving] = useState(false)

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    try {
      await onCreate({ name: name.trim(), icon, template })
      setName('')
      setIcon('feather')
      setTemplate('notes')
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#24211e]/30 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--bg-paper)] p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-book text-2xl text-[var(--ink)]">
            Adicionar nova seção
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-linen)] hover:text-[var(--ink)]"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--ink-soft)]">
              Nome da aba
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Trechos do Kindle, Filmes, Lista de Desejos..."
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-sheet)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--sage)]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[var(--ink-soft)]">
              Ícone
            </label>
            <div className="flex flex-wrap gap-2">
              {ICON_KEYS.map((key) => {
                const Icon = SECTION_ICONS[key]
                const selected = icon === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setIcon(key)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                      selected
                        ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]'
                        : 'border-[var(--line)] bg-[var(--bg-sheet)] text-[var(--ink-soft)] hover:border-[var(--line-strong)]'
                    }`}
                    aria-label={key}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[var(--ink-soft)]">
              Formato da seção
            </label>
            <div className="space-y-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplate(t.id)}
                  className={`flex w-full flex-col rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                    template === t.id
                      ? 'border-[var(--sage)] bg-[var(--sage-soft)]/60'
                      : 'border-[var(--line)] bg-[var(--bg-sheet)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <span className="text-sm font-medium text-[var(--ink)]">
                    {t.label}
                  </span>
                  <span className="text-xs text-[var(--ink-muted)]">
                    {t.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 text-sm text-[var(--ink-soft)] hover:bg-[var(--bg-linen)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="rounded-full bg-[var(--sage)] px-5 py-2 text-sm font-medium text-[#F9F7F2] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? 'Criando...' : 'Criar seção'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
