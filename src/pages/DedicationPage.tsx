import { useState } from 'react'
import { Heart, Image as ImageIcon, Snowflake, X } from 'lucide-react'
import { DEDICATION_PHOTOS, StaticCouplePhoto } from '../config/dedicationPhotos'

interface DedicationPageProps {
  snowEnabled: boolean
  onToggleSnow: () => void
  onWhisper: (title: string, text: string) => void
}

function getDaysTogether(): number {
  // 10 de agosto de 2023 (3 anos e 4 meses completados em 10/12/2026)
  const start = new Date(2023, 7, 10)
  const now = new Date()
  const diff = now.getTime() - start.getTime()
  return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)))
}

export function DedicationPage({
  snowEnabled,
  onToggleSnow,
  onWhisper,
}: DedicationPageProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<StaticCouplePhoto | null>(
    null
  )
  const [hugs, setHugs] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('ray_saved_hugs_v1') || '0')
    } catch {
      return 0
    }
  })

  const daysTogether = getDaysTogether()

  const handleSendHug = () => {
    const next = hugs + 1
    setHugs(next)
    try {
      localStorage.setItem('ray_saved_hugs_v1', String(next))
    } catch {
      // ignore
    }
    onWhisper(
      'Abraço guardado',
      next === 1
        ? 'Um abraço apertado e silencioso da Lari para você, meu amor.'
        : `${next} abraços guardados — e todos eles são seus, Ray.`
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 md:px-10 md:py-14">
      {/* Header */}
      <header className="border-b border-[var(--line)] pb-8 text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg-sheet)] px-3.5 py-1 text-xs text-[var(--ink-soft)]">
          <Heart className="h-3.5 w-3.5 fill-[#b07b72] text-[#b07b72]" strokeWidth={1.6} />
          <span>3 anos e 4 meses · Lari &amp; Ray</span>
        </div>

        <h1 className="mt-4 font-serif-book text-4xl font-normal text-[var(--ink)] sm:text-5xl">
          De Lari para Ray
        </h1>
        <p className="mx-auto mt-3 max-w-lg font-serif-book text-lg italic text-[var(--ink-soft)]">
          “I once believed love would be burning red, but it&apos;s golden, like daylight.”
        </p>
        <p className="mt-3 text-xs tabular-nums text-[var(--ink-muted)]">
          {daysTogether.toLocaleString('pt-BR')} dias juntas · desde 10 de agosto de 2023
        </p>
      </header>

      {/* Love Letter — Two-Column Open Paper Feel */}
      <article className="mt-10 rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] px-7 py-9 sm:px-12 sm:py-12">
        <div className="mx-auto max-w-2xl space-y-5 font-serif-book text-[19px] leading-[1.85] text-[var(--ink)]">
          <p className="italic text-[var(--ink-soft)]">Bem,</p>

          <p>
            Ontem fizemos <strong>3 anos e alguns quebrados</strong> , e eu queria
            te dar um cantinho so seu silencioso, bonito e cheio de paz, assim
            como vc faz a minha vida ser todos os dias, eu fiquei pensando nesses dias que
            vc fala dessas coisas de tirar foto e dieta e vc ama livros, em fim tive a ideia desse site,
            como não consigo dar fisicamnete espero que esse site passe isso meio cliche ate fazer site
          </p>

          <p>
            eu amo o seu jeitinho, amo te ver imersa nos seus livros, e de ouvir taylor swift (mentira) com você e amo o quanto seus
            olhos brilham quando chega o natal, fiz cada detalhe deste site
            pensando em você (pedi para o gemini), para que toda vez que você entrar aqui se sinta
            abraçada
          </p>

          <p>
            obrigada por cada conversa, por cada risada, por cada
            dia comum que vira especial só porque estamos juntas. eu te amo
            muito, meu bem, ontem, hoje, em todos os dias que ainda vamos viver e
            em todos os capítulos que ainda vamos escrever
          </p>

          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[var(--line)] pt-6">
            <div>
              <p className="text-base italic text-[var(--ink-soft)]">
                com todo o meu amor e carinho,
              </p>
              <p className="mt-0.5 text-2xl text-[var(--ink)]">sua Lari</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSendHug}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dcc8c2] bg-[#f8f0ed] px-3.5 py-1.5 font-sans text-xs text-[#8f584e] transition-colors hover:border-[#b07b72]"
              >
                <Heart
                  className="h-3.5 w-3.5 fill-[#b07b72] text-[#b07b72]"
                  strokeWidth={1.6}
                />
                <span>
                  {hugs > 0
                    ? `Guardar um abraço (${hugs})`
                    : 'Guardar um abraço'}
                </span>
              </button>

              {/* Subtle Christmas Easter Egg Button */}
              <button
                type="button"
                onClick={onToggleSnow}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-sans text-xs transition-colors ${snowEnabled
                  ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]'
                  : 'border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--sage)] hover:text-[var(--ink)]'
                  }`}
                title="Easter egg de Natal"
              >
                <Snowflake className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>
                  {snowEnabled ? 'Neve de Natal ligada' : 'Acender o clima de Natal'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Static Couple Photos Section (stored directly in site assets, not DB) */}
      <section className="mt-12">
        <div className="mb-5 flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
          <h2 className="font-serif-book text-2xl text-[var(--ink)]">
            Nossas fotinhas
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">
            Guardadas para sempre aqui no site
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {DEDICATION_PHOTOS.map((photo) => (
            <figure
              key={photo.id}
              className="rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-3.5"
            >
              {photo.src ? (
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  className="block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[var(--bg-linen)]"
                >
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </button>
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-xl border border-dashed border-[var(--line-strong)] bg-[var(--bg-paper)] px-6 text-center">
                  <ImageIcon
                    className="h-6 w-6 text-[var(--ink-muted)]"
                    strokeWidth={1.4}
                  />
                  <p className="mt-2.5 font-serif-book text-base italic text-[var(--ink-soft)]">
                    Espaço guardado para uma foto nossa
                  </p>
                </div>
              )}

              <figcaption className="mt-3 flex items-baseline justify-between gap-2 px-1">
                <span className="font-serif-book text-base text-[var(--ink)]">
                  {photo.caption}
                </span>
                <span className="shrink-0 text-[11px] text-[var(--ink-muted)]">
                  {photo.dateLabel}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Lightbox for static couple photos */}
      {selectedPhoto?.src && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1a17]/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl bg-[var(--bg-paper)] p-3"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              className="absolute right-5 top-5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#24211e]/75 text-white"
              aria-label="Fechar foto"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.caption}
              className="max-h-[75vh] w-auto rounded-xl object-contain"
            />
            <div className="flex items-center justify-between px-2 pt-3">
              <p className="font-serif-book text-lg text-[var(--ink)]">
                {selectedPhoto.caption}
              </p>
              <span className="text-xs text-[var(--ink-muted)]">
                {selectedPhoto.dateLabel}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
