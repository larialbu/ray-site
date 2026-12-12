import { useEffect, useState } from 'react'
import { BookOpen, Check, Star, Tablet, Trash2, X } from 'lucide-react'
import { BookFormat, BookStatus, ShelfItem } from '../../types'

interface OpenBookModalProps {
  book: ShelfItem | null
  onClose: () => void
  onUpdate: (id: string, patch: Partial<ShelfItem>) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

const STATUS_LABELS: { id: BookStatus; label: string }[] = [
  { id: 'lendo', label: 'Lendo' },
  { id: 'lido', label: 'Lido' },
  { id: 'quero_ler', label: 'Quero ler' },
]

export function OpenBookModal({
  book,
  onClose,
  onUpdate,
  onDelete,
}: OpenBookModalProps) {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [format, setFormat] = useState<BookFormat>('fisico')
  const [status, setStatus] = useState<BookStatus>('lido')
  const [rating, setRating] = useState(5)
  const [favoriteQuote, setFavoriteQuote] = useState('')
  const [notes, setNotes] = useState('')
  const [finishedDate, setFinishedDate] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedFeedback, setSavedFeedback] = useState(false)

  useEffect(() => {
    if (!book) return
    setTitle(book.title)
    setAuthor(book.author)
    setFormat(book.format)
    setStatus(book.status)
    setRating(book.rating)
    setFavoriteQuote(book.favorite_quote || '')
    setNotes(book.notes || '')
    setFinishedDate(book.finished_date || '')
    setSavedFeedback(false)
  }, [book])

  if (!book) return null

  const handleSave = async () => {
    setSaving(true)
    try {
      await onUpdate(book.id, {
        title: title.trim() || book.title,
        author: author.trim(),
        format,
        status,
        rating,
        favorite_quote: favoriteQuote,
        notes,
        finished_date: finishedDate || null,
      })
      setSavedFeedback(true)
      window.setTimeout(() => setSavedFeedback(false), 1800)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    await onDelete(book.id)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#211e1a]/45 p-3 backdrop-blur-[3px] sm:p-6"
      onClick={onClose}
    >
      {/* Tactile Open Book Cover Backing */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[18px] p-2 sm:p-3"
        style={{
          backgroundColor: book.spine_color || '#5B6D5B',
          boxShadow: '0 24px 60px rgba(24, 20, 16, 0.34)',
        }}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#faf7f0]/90 text-[var(--ink-soft)] transition-colors hover:bg-white hover:text-[var(--ink)]"
          aria-label="Fechar livro"
        >
          <X className="h-4 w-4" strokeWidth={1.7} />
        </button>

        {/* Two-page Paper Spread */}
        <div className="grid overflow-hidden rounded-[12px] border border-[#d8cfc0] bg-[#fcfaf4] md:grid-cols-2">
          {/* LEFT PAGE — Book Ficha & Identity */}
          <div className="book-gutter-left relative flex flex-col justify-between border-b border-[#e5ddd0] p-6 sm:p-9 md:border-b-0 md:border-r">
            <div>
              {/* Mini spine + format badge */}
              <div className="flex items-start gap-4">
                <div
                  className="book-spine-surface shrink-0 overflow-hidden rounded-[3px] shadow-sm"
                  style={{
                    backgroundColor: book.spine_color,
                    color: book.spine_text_color,
                    width: '32px',
                    height: '112px',
                    backgroundImage: book.spine_image_url
                      ? `url(${book.spine_image_url})`
                      : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                />
                <div className="min-w-0 flex-1 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['fisico', 'kindle'] as BookFormat[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFormat(f)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition-colors ${
                          format === f
                            ? 'bg-[var(--sage-soft)] font-medium text-[var(--sage)]'
                            : 'bg-[#f1ece2] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {f === 'kindle' ? (
                          <Tablet className="h-3 w-3" strokeWidth={1.7} />
                        ) : (
                          <BookOpen className="h-3 w-3" strokeWidth={1.7} />
                        )}
                        {f === 'kindle' ? 'Kindle' : 'Físico'}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-3 w-full bg-transparent font-serif-book text-3xl leading-tight text-[var(--ink)] outline-none focus:underline focus:decoration-[var(--line-strong)] focus:underline-offset-4"
                    aria-label="Título do livro"
                  />
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Nome da autora ou autor"
                    className="mt-1 w-full bg-transparent text-sm text-[var(--ink-muted)] outline-none focus:text-[var(--ink)]"
                    aria-label="Autora ou autor"
                  />
                </div>
              </div>

              {/* Status */}
              <div className="mt-7">
                <span className="block text-[11px] font-medium text-[var(--ink-muted)]">
                  Momento da leitura
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {STATUS_LABELS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStatus(s.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                        status === s.id
                          ? 'border-[var(--sage)] bg-[var(--sage)] text-[#F9F7F2]'
                          : 'border-[#dfd7c9] bg-transparent text-[var(--ink-soft)] hover:border-[var(--line-strong)]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Star rating */}
              <div className="mt-6">
                <span className="block text-[11px] font-medium text-[var(--ink-muted)]">
                  Avaliação
                </span>
                <div className="mt-2 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-0.5 transition-transform hover:scale-110"
                      aria-label={`${star} estrelas`}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= rating
                            ? 'fill-[#c89d54] text-[#c89d54]'
                            : 'text-[#d4cbbd]'
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Date finished */}
              <div className="mt-6">
                <label className="block text-[11px] font-medium text-[var(--ink-muted)]">
                  Data de leitura
                </label>
                <input
                  type="date"
                  value={finishedDate}
                  onChange={(e) => setFinishedDate(e.target.value)}
                  className="mt-1.5 rounded-lg border border-[#e2dad0] bg-[#f8f4ec] px-3 py-1.5 text-xs text-[var(--ink)] outline-none focus:border-[var(--sage)]"
                />
              </div>
            </div>

            {/* Left Page Footer */}
            <div className="mt-8 flex items-center justify-between border-t border-[#ece5d9] pt-4">
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] transition-colors hover:text-[#9c4a40]"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Tirar da estante</span>
              </button>
              <span className="font-serif-book text-xs italic text-[var(--ink-muted)]">
                pág. 01
              </span>
            </div>
          </div>

          {/* RIGHT PAGE — Quotes & Reading Journal */}
          <div className="book-gutter-right flex flex-col justify-between p-6 sm:p-9">
            <div>
              <div>
                <label className="block font-serif-book text-sm italic text-[var(--ink-muted)]">
                  Trecho favorito ou grifo do Kindle
                </label>
                <textarea
                  rows={3}
                  value={favoriteQuote}
                  onChange={(e) => setFavoriteQuote(e.target.value)}
                  placeholder="Guarde aqui uma frase que ficou com você..."
                  className="mt-2 w-full resize-none rounded-xl border border-[#e7dfd2] bg-[#f7f3ea]/70 p-3.5 font-serif-book text-base italic leading-relaxed text-[var(--ink)] outline-none focus:border-[var(--sage)]"
                />
              </div>

              <div className="mt-6">
                <label className="block font-serif-book text-sm italic text-[var(--ink-muted)]">
                  Anotações de leitura
                </label>
                <textarea
                  rows={6}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="O que você sentiu lendo este livro..."
                  className="book-ruled-paper mt-2 w-full resize-none bg-transparent px-1 py-0.5 font-serif-book text-[17px] text-[var(--ink)] outline-none"
                />
              </div>
            </div>

            {/* Right Page Footer */}
            <div className="mt-8 flex items-center justify-between border-t border-[#ece5d9] pt-4">
              <span className="font-serif-book text-xs italic text-[var(--ink-muted)]">
                pág. 02
              </span>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sage)] px-5 py-2 text-xs font-medium text-[#F9F7F2] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {savedFeedback ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>Anotações salvas</span>
                  </>
                ) : (
                  <span>{saving ? 'Salvando...' : 'Salvar páginas'}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
