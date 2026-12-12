import { useRef, useState } from 'react'
import { Camera, Check, RotateCcw, Upload, X } from 'lucide-react'
import { BookFormat, BookStatus, Shelf } from '../../types'
import { Point2D, warpBookSpine } from '../../lib/perspectiveWarp'

interface SpineScannerModalProps {
  open: boolean
  shelves: Shelf[]
  defaultShelfId: string
  onClose: () => void
  onSaveBook: (data: {
    shelf_id: string
    title: string
    author: string
    format: BookFormat
    status: BookStatus
    spine_image_url: string
    width_px: number
    height_px: number
  }) => Promise<void>
}

export function SpineScannerModal({
  open,
  shelves,
  defaultShelfId,
  onClose,
  onSaveBook,
}: SpineScannerModalProps) {
  const [step, setStep] = useState<'capture' | 'crop' | 'details'>('capture')
  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null)
  const [warpedSpineUrl, setWarpedSpineUrl] = useState<string | null>(null)
  // Corners in normalized [0..1] image coordinates: [TL, TR, BR, BL]
  const [corners, setCorners] = useState<[Point2D, Point2D, Point2D, Point2D]>([
    { x: 0.42, y: 0.14 },
    { x: 0.58, y: 0.14 },
    { x: 0.58, y: 0.86 },
    { x: 0.42, y: 0.86 },
  ])
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null)

  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [format, setFormat] = useState<BookFormat>('fisico')
  const [status, setStatus] = useState<BookStatus>('lido')
  const [shelfId, setShelfId] = useState(defaultShelfId)
  const [widthPx, setWidthPx] = useState(42)
  const [heightPx, setHeightPx] = useState(194)
  const [saving, setSaving] = useState(false)

  const imgRef = useRef<HTMLImageElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  if (!open) return null

  const resetAll = () => {
    setStep('capture')
    setRawImageUrl(null)
    setWarpedSpineUrl(null)
    setCorners([
      { x: 0.42, y: 0.14 },
      { x: 0.58, y: 0.14 },
      { x: 0.58, y: 0.86 },
      { x: 0.42, y: 0.86 },
    ])
    setTitle('')
    setAuthor('')
  }

  const handleClose = () => {
    resetAll()
    onClose()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setRawImageUrl(reader.result as string)
      setCorners([
        { x: 0.42, y: 0.14 },
        { x: 0.58, y: 0.14 },
        { x: 0.58, y: 0.86 },
        { x: 0.42, y: 0.86 },
      ])
      setStep('crop')
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const updateCornerFromPointer = (clientX: number, clientY: number, idx: number) => {
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    const nx = Math.max(0.02, Math.min(0.98, (clientX - rect.left) / rect.width))
    const ny = Math.max(0.02, Math.min(0.98, (clientY - rect.top) / rect.height))
    setCorners((prev) => {
      const next = [...prev] as [Point2D, Point2D, Point2D, Point2D]
      next[idx] = { x: nx, y: ny }
      return next
    })
  }

  const handleConfirmArea = () => {
    const img = imgRef.current
    if (!img) return
    const naturalCorners = corners.map((c) => ({
      x: c.x * img.naturalWidth,
      y: c.y * img.naturalHeight,
    })) as [Point2D, Point2D, Point2D, Point2D]

    const resultUrl = warpBookSpine(img, naturalCorners, 140, 560)
    setWarpedSpineUrl(resultUrl)
    setStep('details')
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!warpedSpineUrl || !title.trim()) return
    setSaving(true)
    try {
      await onSaveBook({
        shelf_id: shelfId || shelves[0]?.id,
        title: title.trim(),
        author: author.trim(),
        format,
        status,
        spine_image_url: warpedSpineUrl,
        width_px: widthPx,
        height_px: heightPx,
      })
      handleClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1a18]/75 p-4 backdrop-blur-[2px]">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg-paper)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3.5">
          <h2 className="font-serif-book text-xl text-[var(--ink)]">
            {step === 'capture' && 'Escanear lombada do livro'}
            {step === 'crop' && 'Arraste os 4 cantos na lombada'}
            {step === 'details' && 'Guardar livro na estante'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-linen)] hover:text-[var(--ink)]"
            aria-label="Fechar scanner"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5">
          {step === 'capture' && (
            <div className="flex flex-col items-center">
              {/* Visual dashed frame inspired by Bookology */}
              <div className="relative flex h-72 w-full flex-col items-center justify-center rounded-2xl bg-[#1f1d1a] p-6 text-center">
                <div className="flex h-52 w-24 items-center justify-center rounded-md border-2 border-dashed border-[#f3eee5]/70">
                  <span className="px-2 text-center text-[11px] leading-snug text-[#f3eee5]/75">
                    Alinhe a lombada dentro da moldura
                  </span>
                </div>
                <p className="mt-3 text-xs text-[#c7bfb2]">
                  Tire uma foto da lombada ou escolha da sua galeria
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
                <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--sage)] px-4 py-2.5 text-sm font-medium text-[#F9F7F2] transition-opacity hover:opacity-90">
                  <Camera className="h-4 w-4" strokeWidth={1.7} />
                  <span>Usar câmera</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-sheet)] px-4 py-2.5 text-sm text-[var(--ink)] transition-colors hover:border-[var(--sage)]"
                >
                  <Upload className="h-4 w-4" strokeWidth={1.7} />
                  <span>Escolher foto</span>
                </button>
              </div>
            </div>
          )}

          {step === 'crop' && rawImageUrl && (
            <div className="flex flex-col items-center">
              <p className="mb-3 text-center text-xs text-[var(--ink-soft)]">
                Posicione cada bolinha branca exatamente em um dos 4 cantos da lombada.
              </p>

              <div
                ref={stageRef}
                className="relative max-h-[54vh] select-none overflow-hidden rounded-xl bg-[#181614] touch-none"
                onPointerMove={(e) => {
                  if (draggingIndex !== null) {
                    updateCornerFromPointer(e.clientX, e.clientY, draggingIndex)
                  }
                }}
                onPointerUp={() => setDraggingIndex(null)}
                onPointerCancel={() => setDraggingIndex(null)}
              >
                <img
                  ref={imgRef}
                  src={rawImageUrl}
                  alt="Foto da lombada"
                  className="block max-h-[54vh] w-auto max-w-full select-none object-contain"
                  draggable={false}
                />

                {/* Quad overlay */}
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <polygon
                    points={corners
                      .map((c) => `${c.x * 100},${c.y * 100}`)
                      .join(' ')}
                    fill="rgba(255,255,255,0.12)"
                    stroke="#FFFFFF"
                    strokeWidth="0.6"
                  />
                </svg>

                {/* 4 draggable corner handles */}
                {corners.map((corner, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId)
                      setDraggingIndex(idx)
                    }}
                    style={{
                      left: `${corner.x * 100}%`,
                      top: `${corner.y * 100}%`,
                    }}
                    className="absolute -ml-3.5 -mt-3.5 flex h-7 w-7 cursor-grab items-center justify-center rounded-full border-2 border-[#24211e] bg-white shadow-md active:cursor-grabbing"
                    aria-label={`Canto ${idx + 1}`}
                  >
                    <span className="h-2 w-2 rounded-full bg-[var(--sage)]" />
                  </button>
                ))}
              </div>

              <div className="mt-5 flex w-full items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm text-[var(--ink-soft)] hover:bg-[var(--bg-linen)]"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
                  <span>Tirar novamente</span>
                </button>
                <button
                  type="button"
                  onClick={handleConfirmArea}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sage)] px-5 py-2.5 text-sm font-medium text-[#F9F7F2] transition-opacity hover:opacity-90"
                >
                  <Check className="h-4 w-4" strokeWidth={1.8} />
                  <span>Confirmar área</span>
                </button>
              </div>
            </div>
          )}

          {step === 'details' && warpedSpineUrl && (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                {/* Straightened spine preview */}
                <div className="flex shrink-0 flex-col items-center rounded-xl border border-[var(--line)] bg-[var(--bg-linen)]/60 p-4">
                  <div
                    className="book-spine-surface overflow-hidden rounded-[3px] shadow-md"
                    style={{ width: `${widthPx}px`, height: `${heightPx}px` }}
                  >
                    <img
                      src={warpedSpineUrl}
                      alt="Lombada recortada"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('crop')}
                    className="mt-2.5 text-[11px] text-[var(--ink-muted)] underline underline-offset-2 hover:text-[var(--ink)]"
                  >
                    Ajustar cantos
                  </button>
                </div>

                {/* Book metadata */}
                <div className="w-full flex-1 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-soft)]">
                      Título do livro
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ex.: Little Paris"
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
                      placeholder="Opcional"
                      className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-sheet)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--sage)]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[var(--ink-soft)]">
                        Prateleira
                      </label>
                      <select
                        value={shelfId}
                        onChange={(e) => setShelfId(e.target.value)}
                        className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-sheet)] px-2.5 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--sage)]"
                      >
                        {shelves.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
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

                  <div className="flex gap-2">
                    {(['fisico', 'kindle'] as BookFormat[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFormat(f)}
                        className={`flex-1 rounded-full border py-1.5 text-xs transition-colors ${
                          format === f
                            ? 'border-[var(--sage)] bg-[var(--sage-soft)] font-medium text-[var(--sage)]'
                            : 'border-[var(--line)] bg-[var(--bg-sheet)] text-[var(--ink-soft)]'
                        }`}
                      >
                        {f === 'fisico' ? 'Livro físico' : 'Kindle'}
                      </button>
                    ))}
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
                        max={64}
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
                        min={160}
                        max={215}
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
                  onClick={handleClose}
                  className="rounded-full px-4 py-2 text-sm text-[var(--ink-soft)] hover:bg-[var(--bg-linen)]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || !title.trim()}
                  className="rounded-full bg-[var(--sage)] px-5 py-2 text-sm font-medium text-[#F9F7F2] transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {saving ? 'Colocando...' : 'Colocar na estante'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
