import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Camera,
  Feather,
  Heart,
  Library,
  Plus,
  Snowflake,
  Tablet,
  Utensils,
} from 'lucide-react'
import { ActiveTab, DailyPhoto, MealEntry, ShelfItem } from '../types'
import { getTodayISO } from '../services/seedData'

interface HomePageProps {
  items: ShelfItem[]
  meals: MealEntry[]
  photos: DailyPhoto[]
  onNavigate: (tab: ActiveTab) => void
  onOpenBook: (book: ShelfItem) => void
  onToggleSnow: () => void
}

function getDaysUntilChristmas(): number {
  const now = new Date()
  const year =
    now.getMonth() === 11 && now.getDate() > 25
      ? now.getFullYear() + 1
      : now.getFullYear()
  const christmas = new Date(year, 11, 25)
  const diff = christmas.getTime() - now.getTime()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia, Ray'
  if (hour < 18) return 'Boa tarde, Ray'
  return 'Boa noite, Ray'
}

function formatLongDate(): string {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())
}

const DAILY_LOVE_NOTES = [
  'Você é a minha pessoa favorita no mundo inteiro, Ray.',
  'Lembra de ler sem pressa hoje, meu amor — seu tempo é sagrado.',
  '3 anos e 4 meses e eu continuo apaixonada pelo seu jeitinho quietinho.',
  'Se o dia estiver corrido, aperta o play na Taylor, acende a luz do Kindle e respira fundo.',
  'O Natal fica mil vezes mais bonito porque passo ele com você.',
  '“I want to wear his initial on a chain round my neck, not because he owns me, but ’cause he really knows me.”',
]

export function HomePage({
  items,
  meals,
  photos,
  onNavigate,
  onOpenBook,
  onToggleSnow,
}: HomePageProps) {
  const daysToChristmas = getDaysUntilChristmas()
  const [noteIdx, setNoteIdx] = useState(
    () => new Date().getDate() % DAILY_LOVE_NOTES.length
  )
  const today = getTodayISO()
  const books = items.filter((i) => i.kind === 'book')
  const readingNow =
    books.find((b) => b.status === 'lendo') || books[0] || null
  const booksReadCount = books.filter((b) => b.status === 'lido').length
  const kindleCount = books.filter((b) => b.format === 'kindle').length
  const todayMeals = meals.filter((m) => m.meal_date === today)
  const todayPhotos = photos.filter((p) => p.photo_date === today)

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-12">
      {/* Quiet Editorial Header */}
      <section className="border-b border-[var(--line)] pb-8">
        <p className="text-sm capitalize text-[var(--ink-muted)]">
          {formatLongDate()}
        </p>
        <h1 className="mt-2 font-serif-book text-4xl font-normal text-[var(--ink)] md:text-5xl">
          {getGreeting()}.
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--ink-soft)]">
          Seu refúgio tranquilo para guardar os livros da estante, anotar os
          sabores do dia e colecionar pequenas memórias no seu ritmo.
        </p>

        {/* Quiet Quick Actions */}
        <div className="mt-6 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('bookshelf')}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--sage)] px-4 py-2 text-sm text-[#F9F7F2] transition-opacity hover:opacity-90"
          >
            <Library className="h-4 w-4" strokeWidth={1.6} />
            <span>Ir para a estante</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('meals')}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-sheet)] px-4 py-2 text-sm text-[var(--ink)] transition-colors hover:border-[var(--sage)]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>Anotar o que comi</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-sheet)] px-4 py-2 text-sm text-[var(--ink)] transition-colors hover:border-[var(--sage)]"
          >
            <Camera className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>Guardar foto de hoje</span>
          </button>
        </div>

        {/* Subtle Daily Note from Lari — click to turn to next note */}
        <button
          type="button"
          onClick={() =>
            setNoteIdx((prev) => (prev + 1) % DAILY_LOVE_NOTES.length)
          }
          className="group mt-6 flex w-full items-start gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)]/80 px-4 py-3.5 text-left transition-colors hover:border-[var(--line-strong)] hover:bg-[var(--bg-sheet)]"
          title="Clique para ler outro bilhetinho da Lari"
        >
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--cedar-soft)] text-[var(--cedar)]">
            <Feather className="h-3.5 w-3.5" strokeWidth={1.6} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-serif-book text-[17px] italic leading-snug text-[var(--ink)]">
              “{DAILY_LOVE_NOTES[noteIdx]}”
            </p>
            <p className="mt-1 text-[11px] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--cedar)]">
              Bilhetinho da Lari · toque para abrir outro
            </p>
          </div>
        </button>
      </section>

      {/* Main Editorial Grid: Current Reading Book Spread + Daily Rhythm */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left: Current Reading Spread */}
        <section className="lg:col-span-7">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-serif-book text-2xl text-[var(--ink)]">
              Lendo agora
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('bookshelf')}
              className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              <span>Ver estante ({books.length})</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>

          {readingNow ? (
            <div
              onClick={() => onOpenBook(readingNow)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onOpenBook(readingNow)
              }}
              className="group cursor-pointer rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-6 transition-colors hover:border-[var(--line-strong)]"
            >
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                {/* Tactile Book Spine Preview */}
                <div className="flex shrink-0 items-end justify-center sm:justify-start">
                  <div
                    className="book-spine-surface flex items-center justify-center rounded-[4px] px-1.5 py-3 shadow-sm transition-transform duration-300 group-hover:-translate-y-1"
                    style={{
                      backgroundColor: readingNow.spine_color,
                      color: readingNow.spine_text_color,
                      width: `${Math.max(46, readingNow.width_px + 6)}px`,
                      height: '164px',
                      backgroundImage: readingNow.spine_image_url
                        ? `url(${readingNow.spine_image_url})`
                        : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    {!readingNow.spine_image_url && (
                      <span
                        className="font-serif-book truncate text-xs font-medium tracking-wide"
                        style={{
                          writingMode: 'vertical-rl',
                          transform: 'rotate(180deg)',
                          maxHeight: '140px',
                        }}
                      >
                        {readingNow.title}
                      </span>
                    )}
                  </div>
                </div>

                {/* Book details */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--sage-soft)] px-2.5 py-0.5 text-[var(--sage)]">
                      {readingNow.format === 'kindle' ? (
                        <Tablet className="h-3 w-3" strokeWidth={1.7} />
                      ) : (
                        <BookOpen className="h-3 w-3" strokeWidth={1.7} />
                      )}
                      {readingNow.format === 'kindle' ? 'No Kindle' : 'Livro físico'}
                    </span>
                    <span>
                      {booksReadCount} lidos · {kindleCount} no Kindle
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-serif-book text-2xl text-[var(--ink)]">
                    {readingNow.title}
                  </h3>
                  <p className="text-sm text-[var(--ink-muted)]">
                    {readingNow.author}
                  </p>

                  {readingNow.favorite_quote && (
                    <blockquote className="mt-4 font-serif-book text-base italic leading-relaxed text-[var(--ink-soft)]">
                      “{readingNow.favorite_quote}”
                    </blockquote>
                  )}

                  <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sage)]">
                    <span>Abrir páginas do livro</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--line-strong)] p-8 text-center">
              <p className="font-serif-book text-lg text-[var(--ink-soft)]">
                Sua estante está pronta para o primeiro livro.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('bookshelf')}
                className="mt-3 text-sm font-medium text-[var(--sage)] underline underline-offset-4"
              >
                Abrir estante
              </button>
            </div>
          )}
        </section>

        {/* Right: Today's Meals */}
        <section className="lg:col-span-5">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-serif-book text-2xl text-[var(--ink)]">
              O que comi hoje
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('meals')}
              className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              <span>Abrir diário</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>

          <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-5">
            {todayMeals.length > 0 ? (
              <ul className="divide-y divide-[var(--line)]">
                {todayMeals.slice(0, 4).map((meal) => (
                  <li
                    key={meal.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--ink)]">
                        {meal.title}
                      </p>
                      {meal.notes && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-[var(--ink-muted)]">
                          {meal.notes}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-[var(--ink-muted)]">
                      {meal.meal_time}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-6 text-center">
                <Utensils
                  className="mx-auto h-5 w-5 text-[var(--ink-muted)]"
                  strokeWidth={1.5}
                />
                <p className="mt-2 text-sm text-[var(--ink-muted)]">
                  Nada anotado ainda hoje.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('meals')}
                  className="mt-2 text-xs font-medium text-[var(--sage)] underline underline-offset-4"
                >
                  Registrar primeira refeição
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Bottom: Today's Photo Strip */}
      <section className="mt-10">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-serif-book text-2xl text-[var(--ink)]">
            Galeria do dia
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          >
            <span>Abrir galeria ({photos.length})</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>

        {todayPhotos.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {todayPhotos.slice(0, 4).map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => onNavigate('gallery')}
                className="group overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--bg-sheet)] p-2 text-left transition-colors hover:border-[var(--line-strong)]"
              >
                <div className="aspect-square overflow-hidden rounded-lg bg-[var(--bg-linen)]">
                  <img
                    src={photo.image_url}
                    alt={photo.caption || 'Foto do dia'}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                {photo.caption && (
                  <p className="mt-2 truncate font-serif-book text-sm text-[var(--ink-soft)]">
                    {photo.caption}
                  </p>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--bg-linen)]/45 px-6 py-7 sm:flex-row">
            <div>
              <p className="font-serif-book text-xl text-[var(--ink)]">
                Nenhuma foto guardada hoje ainda.
              </p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Pode ser o céu da janela, seu café, uma página do Kindle ou
                qualquer detalhe bonito do dia.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-sheet)] px-4 py-2 text-sm text-[var(--ink)] transition-colors hover:border-[var(--sage)]"
            >
              <Camera className="h-4 w-4 text-[var(--sage)]" strokeWidth={1.6} />
              <span>Adicionar foto</span>
            </button>
          </div>
        )}
      </section>
      {/* Quiet Dedication & Christmas Easter Egg Footer */}
      <footer className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[var(--line)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => onNavigate('dedication')}
          className="inline-flex items-center gap-2 text-left transition-colors hover:text-[var(--ink)]"
        >
          <Heart className="h-3.5 w-3.5 fill-[#b07b72] text-[#b07b72]" strokeWidth={1.6} />
          <span className="font-serif-book text-sm italic">
            Feito com todo amor de Lari para Ray · 3 anos e 4 meses
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleSnow}
          className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--sage)]"
          title="Clique para ativar a neve suave"
        >
          <Snowflake className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>
            {daysToChristmas === 0
              ? 'Feliz Natal, meu amor'
              : `Faltam ${daysToChristmas} dias para o Natal`}
          </span>
        </button>
      </footer>
    </div>
  )
}
