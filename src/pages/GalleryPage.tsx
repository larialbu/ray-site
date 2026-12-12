import { useMemo, useRef, useState } from 'react'
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  Images,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { DailyPhoto } from '../types'
import { getTodayISO } from '../services/seedData'
import { compressImageFile } from '../lib/perspectiveWarp'

interface GalleryPageProps {
  photos: DailyPhoto[]
  onAddPhoto: (photo: Omit<DailyPhoto, 'id'>) => Promise<void>
  onDeletePhoto: (id: string) => Promise<void>
}

function shiftDate(iso: string, deltaDays: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d + deltaDays)
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
    dt.getDate()
  ).padStart(2, '0')}`
}

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(y, m - 1, d))
}

function getCurrentTimeHHMM(): string {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`
}

export function GalleryPage({
  photos,
  onAddPhoto,
  onDeletePhoto,
}: GalleryPageProps) {
  const today = getTodayISO()
  const [viewAll, setViewAll] = useState(false)
  const [selectedDate, setSelectedDate] = useState(today)
  const [caption, setCaption] = useState('')
  const [pendingImages, setPendingImages] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [lightboxPhoto, setLightboxPhoto] = useState<DailyPhoto | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const visiblePhotos = useMemo(() => {
    if (viewAll) return photos
    return photos.filter((p) => p.photo_date === selectedDate)
  }, [photos, viewAll, selectedDate])

  const handleSelectFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    const compressed = await Promise.all(
      files.map((f) => compressImageFile(f, 1280, 0.86))
    )
    setPendingImages((prev) => [...prev, ...compressed])
    e.target.value = ''
  }

  const handleSavePhotos = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pendingImages.length === 0) return
    setUploading(true)
    try {
      const nowTime = getCurrentTimeHHMM()
      for (const img of pendingImages) {
        await onAddPhoto({
          photo_date: selectedDate,
          photo_time: nowTime,
          caption: caption.trim(),
          image_url: img,
        })
      }
      setPendingImages([])
      setCaption('')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif-book text-3xl text-[var(--ink)] sm:text-4xl">
            Galeria do Dia
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-soft)]">
            {viewAll
              ? `Todas as memórias guardadas (${photos.length})`
              : formatReadableDate(selectedDate)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleSelectFiles}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--sage)] px-4 py-2 text-xs font-medium text-[#F9F7F2] transition-opacity hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>Adicionar fotos</span>
          </button>
        </div>
      </div>

      {/* Date filter & All toggle */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setViewAll(false)
              setSelectedDate((d) => shiftDate(d, -1))
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg-sheet)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
            aria-label="Dia anterior"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setViewAll(false)
              setSelectedDate(e.target.value)
            }}
            className="rounded-full border border-[var(--line)] bg-[var(--bg-sheet)] px-3.5 py-1 text-xs text-[var(--ink)] outline-none focus:border-[var(--sage)]"
          />
          <button
            type="button"
            onClick={() => {
              setViewAll(false)
              setSelectedDate((d) => shiftDate(d, 1))
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg-sheet)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
            aria-label="Próximo dia"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
          </button>
          {selectedDate !== today && !viewAll && (
            <button
              type="button"
              onClick={() => setSelectedDate(today)}
              className="ml-1 rounded-full bg-[var(--sage-soft)] px-3 py-1 text-xs font-medium text-[var(--sage)]"
            >
              Hoje
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setViewAll((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
            viewAll
              ? 'border-[var(--sage)] bg-[var(--sage-soft)] font-medium text-[var(--sage)]'
              : 'border-[var(--line)] bg-[var(--bg-sheet)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
          }`}
        >
          <Images className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>{viewAll ? 'Vendo todas' : 'Ver todas as fotos'}</span>
        </button>
      </div>

      {/* Pending Upload Composer */}
      {pendingImages.length > 0 && (
        <form
          onSubmit={handleSavePhotos}
          className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="font-serif-book text-lg text-[var(--ink)]">
              {pendingImages.length}{' '}
              {pendingImages.length === 1
                ? 'foto selecionada'
                : 'fotos selecionadas'}
            </span>
            <button
              type="button"
              onClick={() => setPendingImages([])}
              className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              Limpar
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {pendingImages.map((src, idx) => (
              <div
                key={idx}
                className="relative aspect-square overflow-hidden rounded-lg bg-[var(--bg-linen)]"
              >
                <img
                  src={src}
                  alt="Prévia"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPendingImages((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white"
                  aria-label="Remover foto"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Escreva uma legenda tranquila para este momento (opcional)..."
              className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--sage)]"
            />
            <button
              type="submit"
              disabled={uploading}
              className="rounded-full bg-[var(--sage)] px-5 py-2 text-xs font-medium text-[#F9F7F2] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {uploading ? 'Guardando...' : 'Guardar na galeria'}
            </button>
          </div>
        </form>
      )}

      {/* Polaroid Editorial Grid */}
      <div className="mt-8">
        {visiblePhotos.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePhotos.map((photo) => (
              <figure
                key={photo.id}
                className="group flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-3 transition-colors hover:border-[var(--line-strong)]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-[var(--bg-linen)]"
                >
                  <img
                    src={photo.image_url}
                    alt={photo.caption || 'Foto do dia'}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </button>
                <figcaption className="mt-3 flex items-start justify-between gap-2 px-1">
                  <div className="min-w-0">
                    <p className="font-serif-book text-base text-[var(--ink)]">
                      {photo.caption || 'Um registro tranquilo do dia'}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                      <Clock className="h-3 w-3" strokeWidth={1.5} />
                      <span className="tabular-nums">{photo.photo_time}</span>
                      {viewAll && (
                        <span>· {formatReadableDate(photo.photo_date)}</span>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeletePhoto(photo.id)}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--ink-muted)] opacity-50 hover:bg-[var(--bg-linen)] hover:text-[#9c4a40] group-hover:opacity-100"
                    aria-label="Apagar foto"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--bg-linen)]/35 px-6 py-14 text-center">
            <Camera
              className="mx-auto h-6 w-6 text-[var(--ink-muted)]"
              strokeWidth={1.5}
            />
            <p className="mt-3 font-serif-book text-xl text-[var(--ink)]">
              Nenhuma foto neste dia ainda.
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--ink-muted)]">
              Adicione fotos do seu dia para criar um álbum calmo de memórias.
            </p>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--sage)] px-4 py-2 text-xs font-medium text-[#F9F7F2]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Escolher fotos</span>
            </button>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxPhoto && (
        <div
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1a17]/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl bg-[var(--bg-paper)] p-3"
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              className="absolute right-5 top-5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#24211e]/75 text-white hover:bg-[#24211e]"
              aria-label="Fechar visualização"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightboxPhoto.image_url}
              alt={lightboxPhoto.caption || 'Foto ampliada'}
              className="max-h-[75vh] w-auto rounded-xl object-contain"
            />
            <div className="flex items-center justify-between px-2 pt-3">
              <p className="font-serif-book text-lg text-[var(--ink)]">
                {lightboxPhoto.caption || 'Registro do dia'}
              </p>
              <span className="text-xs text-[var(--ink-muted)]">
                {formatReadableDate(lightboxPhoto.photo_date)} ·{' '}
                {lightboxPhoto.photo_time}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
