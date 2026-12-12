import { useMemo, useRef, useState } from 'react'
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Cookie,
  Moon,
  Plus,
  Star,
  Sun,
  Trash2,
  Utensils,
  X,
} from 'lucide-react'
import { MealCategory, MealEntry } from '../types'
import { getTodayISO } from '../services/seedData'
import { compressImageFile } from '../lib/perspectiveWarp'

interface MealsPageProps {
  meals: MealEntry[]
  onAddMeal: (entry: Omit<MealEntry, 'id'>) => Promise<void>
  onDeleteMeal: (id: string) => Promise<void>
}

const CATEGORIES: {
  id: MealCategory
  label: string
  icon: typeof Coffee
}[] = [
  { id: 'cafe', label: 'Café da manhã', icon: Coffee },
  { id: 'almoco', label: 'Almoço', icon: Sun },
  { id: 'lanche', label: 'Lanche', icon: Utensils },
  { id: 'jantar', label: 'Jantar', icon: Moon },
  { id: 'docinho', label: 'Docinho', icon: Cookie },
]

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
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(y, m - 1, d))
}

function getCurrentTimeHHMM(): string {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`
}

export function MealsPage({ meals, onAddMeal, onDeleteMeal }: MealsPageProps) {
  const today = getTodayISO()
  const [selectedDate, setSelectedDate] = useState(today)
  const [showForm, setShowForm] = useState(false)

  const [category, setCategory] = useState<MealCategory>('cafe')
  const [title, setTitle] = useState('')
  const [mealTime, setMealTime] = useState(getCurrentTimeHHMM())
  const [notes, setNotes] = useState('')
  const [rating, setRating] = useState(5)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const dayMeals = useMemo(
    () =>
      meals
        .filter((m) => m.meal_date === selectedDate)
        .sort((a, b) => a.meal_time.localeCompare(b.meal_time)),
    [meals, selectedDate]
  )

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImageFile(file, 1000, 0.85)
    setImageUrl(compressed)
    e.target.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    try {
      await onAddMeal({
        meal_date: selectedDate,
        meal_time: mealTime || getCurrentTimeHHMM(),
        category,
        title: title.trim(),
        notes: notes.trim(),
        rating,
        image_url: imageUrl,
      })
      setTitle('')
      setNotes('')
      setImageUrl(null)
      setRating(5)
      setMealTime(getCurrentTimeHHMM())
      setShowForm(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 md:px-10 md:py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif-book text-3xl text-[var(--ink)] sm:text-4xl">
            O que comi hoje
          </h1>
          <p className="mt-1.5 text-sm capitalize text-[var(--ink-soft)]">
            {formatReadableDate(selectedDate)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setMealTime(getCurrentTimeHHMM())
            setShowForm((v) => !v)
          }}
          className="inline-flex items-center gap-2 self-start rounded-full bg-[var(--sage)] px-4 py-2 text-xs font-medium text-[#F9F7F2] transition-opacity hover:opacity-90 sm:self-auto"
        >
          {showForm ? (
            <>
              <X className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Fechar</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Registrar refeição</span>
            </>
          )}
        </button>
      </div>

      {/* Date navigation */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDate((d) => shiftDate(d, -1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg-sheet)] text-[var(--ink-soft)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
            aria-label="Dia anterior"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-full border border-[var(--line)] bg-[var(--bg-sheet)] px-3.5 py-1 text-xs text-[var(--ink)] outline-none focus:border-[var(--sage)]"
          />
          <button
            type="button"
            onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg-sheet)] text-[var(--ink-soft)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
            aria-label="Próximo dia"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
          </button>
          {selectedDate !== today && (
            <button
              type="button"
              onClick={() => setSelectedDate(today)}
              className="ml-1 rounded-full bg-[var(--sage-soft)] px-3 py-1 text-xs font-medium text-[var(--sage)]"
            >
              Hoje
            </button>
          )}
        </div>
        <span className="text-xs text-[var(--ink-muted)]">
          {dayMeals.length} {dayMeals.length === 1 ? 'registro' : 'registros'} neste dia
        </span>
      </div>

      {/* Add Meal Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-5 sm:p-6"
        >
          <h2 className="font-serif-book text-xl text-[var(--ink)]">
            Novo registro do dia
          </h2>

          <div className="mt-4 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const Icon = c.icon
              const active = category === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                    active
                      ? 'border-[var(--sage)] bg-[var(--sage-soft)] font-medium text-[var(--sage)]'
                      : 'border-[var(--line)] text-[var(--ink-soft)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>{c.label}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-medium text-[var(--ink-soft)]">
                O que você comeu?
              </label>
              <input
                type="text"
                required
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Pão de queijo quentinho com café passado"
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--sage)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--ink-soft)]">
                Horário
              </label>
              <input
                type="time"
                value={mealTime}
                onChange={(e) => setMealTime(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--sage)]"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-medium text-[var(--ink-soft)]">
              Anotação (opcional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Estava gostoso? Com quem ou onde estava?"
              className="w-full resize-none rounded-xl border border-[var(--line)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--sage)]"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            {/* Rating */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--ink-muted)]">Nota:</span>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className="p-0.5"
                    aria-label={`${n} estrelas`}
                  >
                    <Star
                      className={`h-4 w-4 ${
                        n <= rating
                          ? 'fill-[#c89d54] text-[#c89d54]'
                          : 'text-[#d4cbbd]'
                      }`}
                      strokeWidth={1.6}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Photo upload */}
            <div className="flex items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3.5 py-1.5 text-xs text-[var(--ink-soft)] hover:border-[var(--sage)] hover:text-[var(--ink)]"
              >
                <Camera className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>{imageUrl ? 'Trocar foto' : 'Adicionar foto'}</span>
              </button>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl(null)}
                  className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  Remover
                </button>
              )}
            </div>
          </div>

          {imageUrl && (
            <div className="mt-4 overflow-hidden rounded-xl border border-[var(--line)]">
              <img
                src={imageUrl}
                alt="Prévia da refeição"
                className="max-h-56 w-full object-cover"
              />
            </div>
          )}

          <div className="mt-5 flex justify-end gap-2 border-t border-[var(--line)] pt-4">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full px-4 py-2 text-xs text-[var(--ink-soft)] hover:bg-[var(--bg-linen)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="rounded-full bg-[var(--sage)] px-5 py-2 text-xs font-medium text-[#F9F7F2] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? 'Salvando...' : 'Salvar registro'}
            </button>
          </div>
        </form>
      )}

      {/* Timeline list */}
      <div className="mt-8">
        {dayMeals.length > 0 ? (
          <div className="space-y-4">
            {dayMeals.map((meal) => {
              const cat =
                CATEGORIES.find((c) => c.id === meal.category) || CATEGORIES[0]
              const CatIcon = cat.icon
              return (
                <article
                  key={meal.id}
                  className="group flex flex-col gap-4 rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-5 sm:flex-row sm:items-start"
                >
                  {meal.image_url && (
                    <div className="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-[var(--bg-linen)] sm:h-28 sm:w-32">
                      <img
                        src={meal.image_url}
                        alt={meal.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-linen)] px-2.5 py-0.5 text-[var(--ink-soft)]">
                          <CatIcon className="h-3 w-3" strokeWidth={1.6} />
                          {cat.label}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="h-3 w-3" strokeWidth={1.6} />
                          {meal.meal_time}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: meal.rating }).map((_, idx) => (
                            <Star
                              key={idx}
                              className="h-3.5 w-3.5 fill-[#c89d54] text-[#c89d54]"
                              strokeWidth={1.5}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteMeal(meal.id)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--ink-muted)] opacity-60 transition-opacity hover:bg-[var(--bg-linen)] hover:text-[#9c4a40] group-hover:opacity-100"
                          aria-label="Remover registro"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-2 font-serif-book text-xl text-[var(--ink)]">
                      {meal.title}
                    </h3>
                    {meal.notes && (
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-soft)]">
                        {meal.notes}
                      </p>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--bg-linen)]/35 px-6 py-12 text-center">
            <Utensils
              className="mx-auto h-6 w-6 text-[var(--ink-muted)]"
              strokeWidth={1.5}
            />
            <p className="mt-3 font-serif-book text-xl text-[var(--ink)]">
              Nenhuma refeição anotada neste dia.
            </p>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Guarde seu café da manhã, almoço, lanchinho ou docinho especial.
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--sage)] px-4 py-2 text-xs font-medium text-[#F9F7F2]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Anotar agora</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
