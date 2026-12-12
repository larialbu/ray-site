import { useEffect, useRef, useState } from 'react'
import { BookOpen, Sparkles, Upload, X } from 'lucide-react'
import { BookFormat, BookStatus, Shelf, TrinketPreset } from '../../types'
import { compressImageFile } from '../../lib/perspectiveWarp'
import { TRINKET_PRESETS, TrinketArtwork } from './TrinketArtwork'

interface AddItemModalProps {
  open: boolean
  initialTab: 'book' | 'trinket'
  shelves: Shelf[]
  defaultShelfId: string
  onClose: () => void
  onAddBook: (data: {
    shelf_id: string
    title: string
    author: string
    format: BookFormat
    status: BookStatus
    spine_color: string
    spine_text_color: string
    width_px: number
    height_px: number
  }) => Promise<void>
  onAddTrinket: (data: {
    shelf_id: string
    title: string
    trinket_preset?: TrinketPreset | null
    trinket_image_url?: string | null
    width_px: number
    height_px: number
  }) => Promise<void>
}

const SPINE_PALETTE = [
  { bg: '#4F6256', text: '#F6F2E9' },
  { bg: '#2C3A47', text: '#EDE7DC' },
  { bg: '#7E5448', text: '#F7F1E8' },
  { bg: '#5C4A52', text: '#F4ECEF' },
  { bg: '#9F7E57', text: '#FAF6EE' },
  { bg: '#D8CFC0', text: '#2A2724' },
  { bg: '#C5B8A5', text: '#2B2723' },
  { bg: '#6C7D87', text: '#F8F6F0' },
  { bg: '#3B3734', text: '#ECE6DA' },
  { bg: '#A66F67', text: '#FAF4F2' },
]

export function AddItemModal({
  open,
  initialTab,
  shelves,
  defaultShelfId,
  onClose,
  onAddBook,
  onAddTrinket,
}: AddItemModalProps) {
  const [tab, setTab] = useState<'book' | 'trinket'>(initialTab)
  const [shelfId, setShelfId] = useState(defaultShelfId)

  // Book fields
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [format, setFormat] = useState<BookFormat>('fisico')
  const [status, setStatus] = useState<BookStatus>('lido')
  const [colorIdx, setColorIdx] = useState(0)
  const [widthPx, setWidthPx] = useState(42)
  const [heightPx, setHeightPx] = useState(192)

  // Trinket fields
  const [selectedPreset, setSelectedPreset] = useState<TrinketPreset>('star-mug')
  const [customTrinketUrl, setCustomTrinketUrl] = useState<string | null>(null)
  const [customTrinketName, setCustomTrinketName] = useState('')
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (open) {
      setTab(initialTab)
      setShelfId(defaultShelfId)
    }
  }, [open, initialTab, defaultShelfId])

  if (!open) return null

  const currentPalette = SPINE_PALETTE[colorIdx] || SPINE_PALETTE[0]
  const activeShelfId = shelfId || shelves[0]?.id

  const handleUploadCustomTrinket = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImageFile(file, 500, 0.9)
    setCustomTrinketUrl(compressed)
    if (!customTrinketName) {
      setCustomTrinketName(file.name.replace(/\.[^.]+$/, ''))
    }
    e.target.value = ''
  }

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !activeShelfId) return
    setSaving(true)
    try {
      await onAddBook({
        shelf_id: activeShelfId,
        title: title.trim(),
        author: author.trim(),
        format,
        status,
        spine_color: currentPalette.bg,
        spine_text_color: currentPalette.text,
        width_px: widthPx,
        height_px: heightPx,
      })
      setTitle('')
      setAuthor('')
      onClose()
    } finally {
      setSaving(false)
    }
  }

  const handleTrinketSubmit = async () => {
    if (!activeShelfId) return
    setSaving(true)
    try {
      if (customTrinketUrl) {
        await onAddTrinket({
          shelf_id: activeShelfId,
          title: customTrinketName.trim() || 'Item especial',
          trinket_preset: null,
          trinket_image_url: customTrinketUrl,
          width_px: 76,
          height_px: 88,
        })
      } else {
        const preset = TRINKET_PRESETS.find((p) => p.id === selectedPreset)!
        await onAddTrinket({
          shelf_id: activeShelfId,
          title: preset.label,
          trinket_preset: preset.id,
          trinket_image_url: null,
          width_px: preset.width,
          height_px: preset.height,
        })
      }
      setCustomTrinketUrl(null)
      setCustomTrinketName('')
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#24211e]/35 p-4 backdrop-blur-[2px]">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--bg-paper)] p-6">
        <div className="flex items-center justify-between">
          <div className="flex rounded-full border border-[var(--line)] bg-[var(--bg-linen)] p-1">
            <button
              type="button"
              onClick={() => setTab('book')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition-colors ${
                tab === 'book'
                  ? 'bg-[var(--bg-sheet)] font-medium text-[var(--ink)]'
                  : 'text-[var(--ink-soft)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.7} />
              <span>Livro manual</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('trinket')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition-colors ${
                tab === 'trinket'
                  ? 'bg-[var(--bg-sheet)] font-medium text-[var(--ink)]'
                  : 'text-[var(--ink-soft)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />
              <span>Item decorativo</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-linen)] hover:text-[var(--ink)]"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* Shelf selector */}
        <div className="mt-4">
          <label className="mb-1 block text-xs font-medium text-[var(--ink-soft)]">
            Prateleira de destino
          </label>
          <select
            value={activeShelfId}
            onChange={(e) => setShelfId(e.target.value)}
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-sheet)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--sage)]"
          >
            {shelves.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        {tab === 'book' ? (
          <form onSubmit={handleBookSubmit} className="mt-5 space-y-4">
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
              {/* Live spine preview */}
              <div className="flex shrink-0 flex-col items-center justify-end rounded-xl border border-[var(--line)] bg-[var(--bg-linen)]/60 px-6 py-4">
                <div
                  className="book-spine-surface flex items-center justify-center rounded-[3px] px-1 py-3 shadow-sm transition-all"
                  style={{
                    backgroundColor: currentPalette.bg,
                    color: currentPalette.text,
                    width: `${widthPx}px`,
                    height: `${heightPx}px`,
                  }}
                >
                  <span
                    className="font-serif-book truncate text-xs font-medium tracking-wide"
                    style={{
                      writingMode: 'vertical-rl',
                      transform: 'rotate(180deg)',
                      maxHeight: `${heightPx - 24}px`,
                    }}
                  >
                    {title.trim() || 'Título do livro'}
                  </span>
                </div>
              </div>

              <div className="w-full flex-1 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink-soft)]">
                    Título
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex.: O Jardim Secreto"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-sheet)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--sage)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink-soft)]">
                    Autora / Autor
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Ex.: Frances Hodgson Burnett"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-sheet)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--sage)]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-soft)]">
                      Formato
                    </label>
                    <select
                      value={format}
                      onChange={(e) => setFormat(e.target.value as BookFormat)}
                      className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-sheet)] px-2.5 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--sage)]"
                    >
                      <option value="fisico">Livro físico</option>
                      <option value="kindle">Kindle</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-soft)]">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as BookStatus)}
                      className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-sheet)] px-2.5 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--sage)]"
                    >
                      <option value="lendo">Lendo agora</option>
                      <option value="lido">Lido</option>
                      <option value="quero_ler">Quero ler</option>
                    </select>
                  </div>
                </div>

                {/* Spine color swatches */}
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-[var(--ink-soft)]">
                    Cor da lombada
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {SPINE_PALETTE.map((c, idx) => (
                      <button
                        key={c.bg}
                        type="button"
                        onClick={() => setColorIdx(idx)}
                        style={{ backgroundColor: c.bg }}
                        className={`h-6 w-6 rounded-full transition-transform ${
                          colorIdx === idx
                            ? 'scale-110 ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--bg-paper)]'
                            : 'hover:scale-105'
                        }`}
                        aria-label={`Cor ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="flex justify-between text-[11px] text-[var(--ink-muted)]">
                      <span>Espessura</span>
                      <span>{widthPx}px</span>
                    </label>
                    <input
                      type="range"
                      min={28}
                      max={60}
                      value={widthPx}
                      onChange={(e) => setWidthPx(Number(e.target.value))}
                      className="w-full accent-[var(--sage)]"
                    />
                  </div>
                  <div>
                    <label className="flex justify-between text-[11px] text-[var(--ink-muted)]">
                      <span>Altura</span>
                      <span>{heightPx}px</span>
                    </label>
                    <input
                      type="range"
                      min={164}
                      max={212}
                      value={heightPx}
                      onChange={(e) => setHeightPx(Number(e.target.value))}
                      className="w-full accent-[var(--sage)]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[var(--line)] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-4 py-2 text-sm text-[var(--ink-soft)] hover:bg-[var(--bg-linen)]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving || !title.trim()}
                className="rounded-full bg-[var(--sage)] px-5 py-2 text-sm font-medium text-[#F9F7F2] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {saving ? 'Adicionando...' : 'Colocar na estante'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-5">
            <div>
              <span className="mb-2 block text-xs font-medium text-[var(--ink-soft)]">
                Objetos para enfeitar a prateleira
              </span>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {TRINKET_PRESETS.map((preset) => {
                  const active = !customTrinketUrl && selectedPreset === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setCustomTrinketUrl(null)
                        setSelectedPreset(preset.id)
                      }}
                      className={`flex flex-col items-center justify-between rounded-xl border p-3 transition-colors ${
                        active
                          ? 'border-[var(--sage)] bg-[var(--sage-soft)]/60'
                          : 'border-[var(--line)] bg-[var(--bg-sheet)] hover:border-[var(--line-strong)]'
                      }`}
                    >
                      <div className="flex h-16 items-end justify-center">
                        <TrinketArtwork
                          preset={preset.id}
                          width={Math.round(preset.width * 0.62)}
                          height={Math.round(preset.height * 0.62)}
                        />
                      </div>
                      <span className="mt-2 text-center text-[11px] leading-tight text-[var(--ink-soft)]">
                        {preset.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Custom PNG / Sticker upload */}
            <div className="rounded-xl border border-dashed border-[var(--line-strong)] bg-[var(--bg-linen)]/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[var(--ink)]">
                    Ou envie um item seu (PNG / foto)
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Adesivos, pelúcias, lembranças ou qualquer objeto aleatório.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--bg-sheet)] px-3.5 py-1.5 text-xs text-[var(--ink)] hover:border-[var(--sage)]"
                >
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Escolher imagem</span>
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadCustomTrinket}
                  className="hidden"
                />
              </div>

              {customTrinketUrl && (
                <div className="mt-3 flex items-center gap-3 rounded-lg bg-[var(--bg-sheet)] p-2.5">
                  <img
                    src={customTrinketUrl}
                    alt="Prévia do item"
                    className="h-12 w-12 object-contain"
                  />
                  <input
                    type="text"
                    value={customTrinketName}
                    onChange={(e) => setCustomTrinketName(e.target.value)}
                    placeholder="Nome do item"
                    className="flex-1 bg-transparent text-xs text-[var(--ink)] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomTrinketUrl(null)}
                    className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  >
                    Remover
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-[var(--line)] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-4 py-2 text-sm text-[var(--ink-soft)] hover:bg-[var(--bg-linen)]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleTrinketSubmit}
                disabled={saving}
                className="rounded-full bg-[var(--sage)] px-5 py-2 text-sm font-medium text-[#F9F7F2] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {saving ? 'Adicionando...' : 'Colocar na prateleira'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
