import { useEffect, useRef, useState } from 'react'
import { Check, Plus, Trash2, Upload } from 'lucide-react'
import { CustomSection, CustomSectionEntry } from '../types'
import { customSectionsApi } from '../services/api'
import { getTodayISO } from '../services/seedData'
import { compressImageFile } from '../lib/perspectiveWarp'

interface CustomSectionPageProps {
  section: CustomSection
}

export function CustomSectionPage({ section }: CustomSectionPageProps) {
  const [entries, setEntries] = useState<CustomSectionEntry[]>([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    let active = true
    customSectionsApi.listEntries(section.id).then((data) => {
      if (active) setEntries(data)
    })
    return () => {
      active = false
    }
  }, [section.id])

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImageFile(file, 1200, 0.85)
    setImageUrl(compressed)
    e.target.value = ''
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (section.template === 'gallery' && !imageUrl) return
    if (section.template !== 'gallery' && !title.trim() && !content.trim()) return

    setSaving(true)
    try {
      const created = await customSectionsApi.createEntry({
        section_id: section.id,
        title: title.trim(),
        content: content.trim(),
        checked: false,
        image_url: imageUrl,
        entry_date: getTodayISO(),
      })
      setEntries((prev) => [created, ...prev])
      setTitle('')
      setContent('')
      setImageUrl(null)
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (entry: CustomSectionEntry) => {
    const next = !entry.checked
    setEntries((prev) =>
      prev.map((e) => (e.id === entry.id ? { ...e, checked: next } : e))
    )
    await customSectionsApi.toggleEntry(entry.id, next)
  }

  const handleDelete = async (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id))
    await customSectionsApi.removeEntry(id)
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 md:px-10 md:py-10">
      <div className="border-b border-[var(--line)] pb-6">
        <h1 className="font-serif-book text-3xl text-[var(--ink)] sm:text-4xl">
          {section.name}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--ink-soft)]">
          {section.template === 'notes' && 'Espaço livre para suas notas e pensamentos.'}
          {section.template === 'checklist' && 'Sua lista organizada no seu ritmo.'}
          {section.template === 'gallery' && 'Álbum visual desta seção.'}
        </p>
      </div>

      {/* Composer */}
      <form
        onSubmit={handleAdd}
        className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-5"
      >
        {section.template === 'checklist' && (
          <div className="flex gap-2.5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Adicionar item à lista..."
              className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--sage)]"
            />
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sage)] px-4 py-2 text-xs font-medium text-[#F9F7F2] disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Adicionar</span>
            </button>
          </div>
        )}

        {section.template === 'notes' && (
          <div className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título da nota (opcional)"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--sage)]"
            />
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Escreva aqui com calma..."
              className="w-full resize-none rounded-xl border border-[var(--line)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--sage)]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving || (!title.trim() && !content.trim())}
                className="rounded-full bg-[var(--sage)] px-5 py-2 text-xs font-medium text-[#F9F7F2] disabled:opacity-50"
              >
                {saving ? 'Salvando...' : 'Guardar nota'}
              </button>
            </div>
          </div>
        )}

        {section.template === 'gallery' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleImagePick}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--line-strong)] px-4 py-2 text-xs text-[var(--ink)] hover:border-[var(--sage)]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{imageUrl ? 'Trocar foto' : 'Escolher imagem'}</span>
              </button>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Legenda opcional..."
                className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--sage)]"
              />
              <button
                type="submit"
                disabled={saving || !imageUrl}
                className="rounded-full bg-[var(--sage)] px-5 py-2 text-xs font-medium text-[#F9F7F2] disabled:opacity-50"
              >
                Guardar
              </button>
            </div>
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Prévia"
                className="max-h-56 rounded-xl object-cover"
              />
            )}
          </div>
        )}
      </form>

      {/* Entries */}
      <div className="mt-7">
        {entries.length === 0 ? (
          <p className="py-10 text-center font-serif-book text-lg italic text-[var(--ink-muted)]">
            Esta seção ainda está em branco, esperando seu primeiro registro.
          </p>
        ) : section.template === 'checklist' ? (
          <ul className="divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] px-5">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="group flex items-center justify-between gap-3 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleToggle(entry)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      entry.checked
                        ? 'border-[var(--sage)] bg-[var(--sage)] text-white'
                        : 'border-[var(--line-strong)] bg-[var(--bg-paper)]'
                    }`}
                  >
                    {entry.checked && <Check className="h-3.5 w-3.5" strokeWidth={2.2} />}
                  </span>
                  <span
                    className={`text-sm ${
                      entry.checked
                        ? 'text-[var(--ink-muted)] line-through'
                        : 'text-[var(--ink)]'
                    }`}
                  >
                    {entry.title}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  className="text-[var(--ink-muted)] opacity-0 hover:text-[#9c4a40] group-hover:opacity-100"
                  aria-label="Remover item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : section.template === 'gallery' ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="group rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-3"
              >
                {entry.image_url && (
                  <img
                    src={entry.image_url}
                    alt={entry.title || 'Foto'}
                    className="aspect-square w-full rounded-xl object-cover"
                  />
                )}
                <div className="mt-2.5 flex items-center justify-between px-1">
                  <span className="font-serif-book text-base text-[var(--ink)]">
                    {entry.title || 'Sem legenda'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    className="text-[var(--ink-muted)] opacity-50 hover:text-[#9c4a40] group-hover:opacity-100"
                    aria-label="Remover foto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {entries.map((entry) => (
              <article
                key={entry.id}
                className="group rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {entry.title && (
                      <h3 className="font-serif-book text-xl text-[var(--ink)]">
                        {entry.title}
                      </h3>
                    )}
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[var(--ink-soft)]">
                      {entry.content}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    className="text-[var(--ink-muted)] opacity-50 hover:text-[#9c4a40] group-hover:opacity-100"
                    aria-label="Remover nota"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
