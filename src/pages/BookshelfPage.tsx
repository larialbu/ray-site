import { useEffect, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  BookOpen,
  Camera,
  Check,
  GripVertical,
  Move,
  Plus,
  Sparkles,
  Tablet,
  Trash2,
} from 'lucide-react'
import {
  BookFormat,
  BookStatus,
  Shelf,
  ShelfItem,
  TrinketPreset,
  WoodTheme,
} from '../types'
import { TrinketArtwork } from '../components/bookshelf/TrinketArtwork'
import { SpineScannerModal } from '../components/bookshelf/SpineScannerModal'
import { AddItemModal } from '../components/bookshelf/AddItemModal'

interface BookshelfPageProps {
  shelves: Shelf[]
  items: ShelfItem[]
  woodTheme: WoodTheme
  onChangeWoodTheme: (theme: WoodTheme) => void
  onOpenBook: (book: ShelfItem) => void
  onTrinketClick: (trinket: ShelfItem) => void
  onAddBook: (item: Omit<ShelfItem, 'id'>) => Promise<void>
  onDeleteItem: (id: string) => Promise<void>
  onReorderItems: (nextItems: ShelfItem[]) => Promise<void>
  onAddShelf: () => Promise<Shelf>
  onRemoveShelf: (id: string) => Promise<void>
}

function getItemFootprint(item: Pick<ShelfItem, 'kind' | 'width_px'>): number {
  return item.kind === 'trinket' ? item.width_px + 15 : item.width_px + 3
}

function packItemsIntoRows(
  items: ShelfItem[],
  maxRowWidth: number
): ShelfItem[][] {
  if (items.length === 0) return [[]]
  const safeMax = Math.max(180, maxRowWidth)
  const rows: ShelfItem[][] = []
  let currentRow: ShelfItem[] = []
  let currentWidth = 0

  for (const item of items) {
    const footprint = getItemFootprint(item)
    if (currentRow.length > 0 && currentWidth + footprint > safeMax) {
      rows.push(currentRow)
      currentRow = [item]
      currentWidth = footprint
    } else {
      currentRow.push(item)
      currentWidth += footprint
    }
  }
  if (currentRow.length > 0) rows.push(currentRow)
  return rows
}

const WOOD_STYLES: Record<
  WoodTheme,
  {
    label: string
    swatch: string
    frameBg: string
    backBg: string
    plankBg: string
    plankBorder: string
    labelText: string
  }
> = {
  espresso: {
    label: 'Madeira escura',
    swatch: '#26211D',
    frameBg: '#231E1B',
    backBg: '#12100E',
    plankBg: 'linear-gradient(180deg, #322B26 0%, #241F1B 100%)',
    plankBorder: '#3C342E',
    labelText: '#BEB6AA',
  },
  walnut: {
    label: 'Nogueira',
    swatch: '#5C4332',
    frameBg: '#513B2C',
    backBg: '#2E2119',
    plankBg: 'linear-gradient(180deg, #6A4E3B 0%, #4E3829 100%)',
    plankBorder: '#7A5B45',
    labelText: '#D8C8B8',
  },
  oak: {
    label: 'Carvalho claro',
    swatch: '#C9AD88',
    frameBg: '#C4A882',
    backBg: '#EAE1D3',
    plankBg: 'linear-gradient(180deg, #D5BC99 0%, #BA9C75 100%)',
    plankBorder: '#DFC9AA',
    labelText: '#574B3E',
  },
  chalk: {
    label: 'Branco giz',
    swatch: '#EDE9E0',
    frameBg: '#E6E0D5',
    backBg: '#F6F3EC',
    plankBg: 'linear-gradient(180deg, #F0ECE3 0%, #DFD8CB 100%)',
    plankBorder: '#F7F4EE',
    labelText: '#6F675E',
  },
}

function ShelfItemVisual({
  item,
  organizeMode,
  onClick,
  onDeleteTrinket,
}: {
  item: ShelfItem
  organizeMode: boolean
  onClick?: () => void
  onDeleteTrinket?: () => void
}) {
  if (item.kind === 'trinket') {
    return (
      <div
        role={organizeMode ? undefined : 'button'}
        tabIndex={organizeMode ? undefined : 0}
        onClick={() => {
          if (!organizeMode) onClick?.()
        }}
        onKeyDown={(e) => {
          if (!organizeMode && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            onClick?.()
          }
        }}
        className={`group relative flex shrink-0 items-end justify-center px-1.5 transition-transform duration-200 ${
          organizeMode
            ? 'cursor-grab active:cursor-grabbing'
            : 'cursor-pointer hover:-translate-y-1'
        }`}
        title={organizeMode ? item.title : `${item.title} — clique para descobrir`}
      >
        <TrinketArtwork
          preset={item.trinket_preset}
          imageUrl={item.trinket_image_url}
          title={item.title}
          width={item.width_px}
          height={item.height_px}
        />
        {organizeMode && onDeleteTrinket && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation()
              onDeleteTrinket()
            }}
            className="absolute -right-1 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#24211e]/85 text-white opacity-90 hover:bg-[#9c4a40]"
            aria-label={`Remover ${item.title}`}
            title="Remover item"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        )}
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (!organizeMode) onClick?.()
      }}
      title={`${item.title}${item.author ? ` — ${item.author}` : ''}`}
      style={{
        width: `${item.width_px}px`,
        height: `${item.height_px}px`,
        backgroundColor: item.spine_color,
        color: item.spine_text_color,
        backgroundImage: item.spine_image_url
          ? `url(${item.spine_image_url})`
          : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      className={`book-spine-surface group relative flex shrink-0 flex-col items-center justify-between overflow-hidden rounded-t-[3px] rounded-b-[1px] px-1 py-2.5 shadow-[1px_0_4px_rgba(0,0,0,0.35)] transition-transform duration-200 ${
        organizeMode
          ? 'cursor-grab active:cursor-grabbing'
          : 'cursor-pointer hover:-translate-y-2'
      }`}
    >
      {/* Subtle top & bottom foil bands on manual spines */}
      {!item.spine_image_url && (
        <>
          <span className="h-[1px] w-full bg-current opacity-20" />
          <span
            className="font-serif-book my-auto overflow-hidden text-ellipsis whitespace-nowrap text-[12px] font-medium leading-none tracking-[0.02em]"
            style={{
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
              maxHeight: `${Math.max(96, item.height_px - 44)}px`,
            }}
          >
            {item.title}
          </span>
          <span className="flex flex-col items-center gap-1">
            {item.format === 'kindle' && (
              <Tablet className="h-2.5 w-2.5 opacity-60" strokeWidth={1.8} />
            )}
            <span className="h-[1px] w-full bg-current opacity-20" />
          </span>
        </>
      )}

      {organizeMode && (
        <span className="absolute right-0.5 top-1 rounded bg-black/35 p-0.5 text-white/90">
          <GripVertical className="h-3 w-3" />
        </span>
      )}
    </button>
  )
}

function SortableShelfItem({
  item,
  organizeMode,
  onOpenBook,
  onTrinketClick,
  onDeleteItem,
}: {
  item: ShelfItem
  organizeMode: boolean
  onOpenBook: (book: ShelfItem) => void
  onTrinketClick: (trinket: ShelfItem) => void
  onDeleteItem: (id: string) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
    disabled: !organizeMode,
    data: { shelfId: item.shelf_id },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(organizeMode ? attributes : {})}
      {...(organizeMode ? listeners : {})}
      className="flex items-end touch-none"
    >
      <ShelfItemVisual
        item={item}
        organizeMode={organizeMode}
        onClick={() =>
          item.kind === 'book' ? onOpenBook(item) : onTrinketClick(item)
        }
        onDeleteTrinket={() => onDeleteItem(item.id)}
      />
    </div>
  )
}

function ShelfRow({
  shelf,
  items,
  woodTheme,
  organizeMode,
  canRemove,
  maxRowWidth,
  onOpenBook,
  onTrinketClick,
  onDeleteItem,
  onRemoveShelf,
}: {
  shelf: Shelf
  items: ShelfItem[]
  woodTheme: WoodTheme
  organizeMode: boolean
  canRemove: boolean
  maxRowWidth: number
  onOpenBook: (book: ShelfItem) => void
  onTrinketClick: (trinket: ShelfItem) => void
  onDeleteItem: (id: string) => void
  onRemoveShelf: (id: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `shelf-drop:${shelf.id}`,
    data: { shelfId: shelf.id },
  })

  const wood = WOOD_STYLES[woodTheme]
  const rows = useMemo(
    () => packItemsIntoRows(items, maxRowWidth),
    [items, maxRowWidth]
  )

  return (
    <div
      ref={setNodeRef}
      className={`relative transition-colors ${
        isOver && organizeMode ? 'ring-2 ring-inset ring-[var(--sage)]' : ''
      }`}
    >
      <SortableContext
        items={items.map((i) => i.id)}
        strategy={horizontalListSortingStrategy}
      >
        {rows.map((rowItems, rowIndex) => (
          <div key={`${shelf.id}-row-${rowIndex}`} className="relative">
            {/* Shelf compartment — never wraps; overflow drops onto a real plank below */}
            <div
              style={{ backgroundColor: wood.backBg }}
              className="relative px-4 pt-5 sm:px-6"
            >
              {rowIndex === 0 && (
                <div className="mb-2 flex items-center justify-between">
                  <span
                    style={{ color: wood.labelText }}
                    className="font-serif-book text-xs italic opacity-80"
                  >
                    {shelf.title}
                  </span>
                  {organizeMode && canRemove && (
                    <button
                      type="button"
                      onClick={() => onRemoveShelf(shelf.id)}
                      className="text-[11px] text-[#c88a82] hover:underline"
                    >
                      Remover prateleira
                    </button>
                  )}
                </div>
              )}

              <div className="flex min-h-[196px] flex-nowrap items-end gap-[3px] overflow-hidden pb-0">
                {rowItems.length > 0 ? (
                  rowItems.map((item) => (
                    <SortableShelfItem
                      key={item.id}
                      item={item}
                      organizeMode={organizeMode}
                      onOpenBook={onOpenBook}
                      onTrinketClick={onTrinketClick}
                      onDeleteItem={onDeleteItem}
                    />
                  ))
                ) : (
                  <div
                    style={{ color: wood.labelText }}
                    className="flex h-[180px] w-full items-center justify-center text-xs opacity-50"
                  >
                    {organizeMode
                      ? 'Solte um livro ou item aqui'
                      : 'Prateleira livre'}
                  </div>
                )}
              </div>
            </div>

            {/* Real wood plank under every single visual row */}
            <div
              style={{
                background: wood.plankBg,
                borderTop: `1px solid ${wood.plankBorder}`,
              }}
              className="h-4 w-full shadow-[0_6px_14px_rgba(0,0,0,0.22)]"
            />
          </div>
        ))}
      </SortableContext>
    </div>
  )
}

export function BookshelfPage({
  shelves,
  items,
  woodTheme,
  onChangeWoodTheme,
  onOpenBook,
  onTrinketClick,
  onAddBook,
  onDeleteItem,
  onReorderItems,
  onAddShelf,
  onRemoveShelf,
}: BookshelfPageProps) {
  const [organizeMode, setOrganizeMode] = useState(false)
  const [filter, setFilter] = useState<'todos' | 'lendo' | 'lido' | 'kindle'>(
    'todos'
  )
  const [scannerOpen, setScannerOpen] = useState(false)
  const [addModal, setAddModal] = useState<{
    open: boolean
    tab: 'book' | 'trinket'
  }>({ open: false, tab: 'book' })
  const [activeDragId, setActiveDragId] = useState<string | null>(null)
  const [localItems, setLocalItems] = useState<ShelfItem[] | null>(null)
  const bookcaseInnerRef = useRef<HTMLDivElement | null>(null)
  const [maxRowWidth, setMaxRowWidth] = useState(720)

  useEffect(() => {
    const el = bookcaseInnerRef.current
    if (!el) return
    const updateWidth = () => {
      const rect = el.getBoundingClientRect()
      const horizontalPad = window.innerWidth >= 640 ? 48 : 32
      setMaxRowWidth(Math.max(200, Math.floor(rect.width - horizontalPad)))
    }
    updateWidth()
    const observer = new ResizeObserver(updateWidth)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const displayItems = localItems ?? items

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 140, tolerance: 5 },
    })
  )

  const filteredItems = useMemo(() => {
    if (filter === 'todos') return displayItems
    return displayItems.filter((item) => {
      if (item.kind === 'trinket') return true
      if (filter === 'kindle') return item.format === 'kindle'
      return item.status === filter
    })
  }, [displayItems, filter])

  const activeItem = activeDragId
    ? displayItems.find((i) => i.id === activeDragId) || null
    : null

  const bookCount = items.filter((i) => i.kind === 'book').length
  const wood = WOOD_STYLES[woodTheme]

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id))
    setLocalItems([...items])
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return
    const activeId = String(active.id)
    const overId = String(over.id)
    if (activeId === overId) return

    setLocalItems((prev) => {
      const current = prev ?? [...items]
      const activeIdx = current.findIndex((i) => i.id === activeId)
      if (activeIdx === -1) return current

      let targetShelfId: string | null = null
      if (overId.startsWith('shelf-drop:')) {
        targetShelfId = overId.replace('shelf-drop:', '')
      } else {
        const overItem = current.find((i) => i.id === overId)
        if (overItem) targetShelfId = overItem.shelf_id
      }
      if (!targetShelfId) return current

      const updated = [...current]
      if (updated[activeIdx].shelf_id !== targetShelfId) {
        updated[activeIdx] = { ...updated[activeIdx], shelf_id: targetShelfId }
      }

      const overIdx = updated.findIndex((i) => i.id === overId)
      if (overIdx !== -1 && activeIdx !== overIdx) {
        return arrayMove(updated, activeIdx, overIdx)
      }
      return updated
    })
  }

  const handleDragEnd = async (_event: DragEndEvent) => {
    setActiveDragId(null)
    if (!localItems) return

    // Recompute clean sequential positions per shelf
    const byShelf = new Map<string, number>()
    const normalized = localItems.map((item) => {
      const pos = byShelf.get(item.shelf_id) ?? 0
      byShelf.set(item.shelf_id, pos + 1)
      return { ...item, position: pos }
    })

    setLocalItems(null)
    await onReorderItems(normalized)
  }

  const getNextPosition = (shelfId: string) =>
    items.filter((i) => i.shelf_id === shelfId).length

  /**
   * Checks if the chosen shelf has room for the new item; if it exceeds the
   * shelf width limit, automatically places it in the next shelf below
   * (creating a new shelf if needed).
   */
  const resolveTargetShelf = async (
    preferredShelfId: string,
    kind: 'book' | 'trinket',
    widthPx: number
  ): Promise<string> => {
    const needed = getItemFootprint({ kind, width_px: widthPx })
    const startIdx = Math.max(
      0,
      shelves.findIndex((s) => s.id === preferredShelfId)
    )

    for (let i = startIdx; i < shelves.length; i++) {
      const shelf = shelves[i]
      const used = items
        .filter((item) => item.shelf_id === shelf.id)
        .reduce((acc, item) => acc + getItemFootprint(item), 0)
      if (used + needed <= maxRowWidth) {
        return shelf.id
      }
    }

    const newShelf = await onAddShelf()
    return newShelf.id
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-7 sm:px-8 sm:py-10">
      {/* Header & Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-serif-book text-3xl text-[var(--ink)] sm:text-4xl">
            Estante de Livros
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-soft)]">
            {bookCount} {bookCount === 1 ? 'livro' : 'livros'} na estante · clique
            em qualquer livro para abrir suas páginas, ou organize arrastando.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sage)] px-4 py-2 text-xs font-medium text-[#F9F7F2] transition-opacity hover:opacity-90"
          >
            <Camera className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>Escanear lombada</span>
          </button>
          <button
            type="button"
            onClick={() => setAddModal({ open: true, tab: 'book' })}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--bg-sheet)] px-3.5 py-2 text-xs text-[var(--ink)] transition-colors hover:border-[var(--sage)]"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Novo livro</span>
          </button>
          <button
            type="button"
            onClick={() => setAddModal({ open: true, tab: 'trinket' })}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--bg-sheet)] px-3.5 py-2 text-xs text-[var(--ink)] transition-colors hover:border-[var(--sage)]"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Adicionar item</span>
          </button>
          <button
            type="button"
            onClick={() => setOrganizeMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
              organizeMode
                ? 'bg-[#24211e] text-[#F9F7F2]'
                : 'border border-[var(--line-strong)] bg-[var(--bg-linen)] text-[var(--ink)] hover:bg-[var(--bg-sheet)]'
            }`}
          >
            {organizeMode ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Concluir</span>
              </>
            ) : (
              <>
                <Move className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Mover itens</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Filter & Wood Finish Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'todos', label: 'Todos' },
              { id: 'lendo', label: 'Lendo' },
              { id: 'lido', label: 'Lidos' },
              { id: 'kindle', label: 'Kindle' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3 py-1 text-xs transition-colors ${
                filter === f.id
                  ? 'bg-[var(--sage-soft)] font-medium text-[var(--sage)]'
                  : 'text-[var(--ink-soft)] hover:bg-[var(--bg-linen)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Wood finish swatches */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--ink-muted)]">Madeira:</span>
          {(Object.keys(WOOD_STYLES) as WoodTheme[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onChangeWoodTheme(key)}
              style={{ backgroundColor: WOOD_STYLES[key].swatch }}
              title={WOOD_STYLES[key].label}
              aria-label={WOOD_STYLES[key].label}
              className={`h-5 w-5 rounded-full border border-black/15 transition-transform ${
                woodTheme === key
                  ? 'scale-110 ring-2 ring-[var(--sage)] ring-offset-2 ring-offset-[var(--bg-paper)]'
                  : 'hover:scale-105'
              }`}
            />
          ))}
        </div>
      </div>

      {organizeMode && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[var(--sage)]/30 bg-[var(--sage-soft)]/50 px-4 py-2.5 text-xs text-[var(--ink)]">
          <span>
            Modo de organização ativo — arraste livros e itens para trocar de lugar
            ou mudar de prateleira.
          </span>
          <button
            type="button"
            onClick={() => setOrganizeMode(false)}
            className="font-medium text-[var(--sage)] underline underline-offset-2"
          >
            Concluir
          </button>
        </div>
      )}

      {/* Bookcase Frame */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div
          style={{ backgroundColor: wood.frameBg }}
          className="mt-6 overflow-hidden rounded-2xl p-3 shadow-[0_18px_40px_rgba(36,33,30,0.12)] sm:p-4"
        >
          <div ref={bookcaseInnerRef} className="overflow-hidden rounded-lg">
            {shelves.map((shelf) => {
              const shelfItems = filteredItems
                .filter((i) => i.shelf_id === shelf.id)
                .sort((a, b) => a.position - b.position)

              return (
                <ShelfRow
                  key={shelf.id}
                  shelf={shelf}
                  items={shelfItems}
                  woodTheme={woodTheme}
                  organizeMode={organizeMode}
                  canRemove={shelves.length > 1}
                  maxRowWidth={maxRowWidth}
                  onOpenBook={onOpenBook}
                  onTrinketClick={onTrinketClick}
                  onDeleteItem={onDeleteItem}
                  onRemoveShelf={onRemoveShelf}
                />
              )
            })}
          </div>
        </div>

        <DragOverlay>
          {activeItem ? (
            <div className="scale-105 opacity-95 drop-shadow-xl">
              <ShelfItemVisual item={activeItem} organizeMode={false} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Add new shelf button */}
      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={onAddShelf}
          className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[var(--line-strong)] px-4 py-2 text-xs text-[var(--ink-soft)] transition-colors hover:border-[var(--sage)] hover:bg-[var(--bg-sheet)] hover:text-[var(--sage)]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span>Adicionar prateleira</span>
        </button>
      </div>

      {/* 4-Corner Spine Scanner Modal */}
      <SpineScannerModal
        open={scannerOpen}
        shelves={shelves}
        defaultShelfId={shelves[0]?.id || ''}
        onClose={() => setScannerOpen(false)}
        onSaveBook={async (data) => {
          const targetShelfId = await resolveTargetShelf(
            data.shelf_id,
            'book',
            data.width_px
          )
          await onAddBook({
            shelf_id: targetShelfId,
            kind: 'book',
            position: getNextPosition(targetShelfId),
            title: data.title,
            author: data.author,
            format: data.format,
            status: data.status,
            rating: 5,
            spine_color: '#3B3734',
            spine_text_color: '#F9F7F2',
            spine_image_url: data.spine_image_url,
            width_px: data.width_px,
            height_px: data.height_px,
            notes: '',
            favorite_quote: '',
            finished_date: null,
          })
        }}
      />

      {/* Manual Book / Trinket Modal */}
      <AddItemModal
        open={addModal.open}
        initialTab={addModal.tab}
        shelves={shelves}
        defaultShelfId={shelves[0]?.id || ''}
        onClose={() => setAddModal((prev) => ({ ...prev, open: false }))}
        onAddBook={async (data: {
          shelf_id: string
          title: string
          author: string
          format: BookFormat
          status: BookStatus
          spine_color: string
          spine_text_color: string
          width_px: number
          height_px: number
        }) => {
          const targetShelfId = await resolveTargetShelf(
            data.shelf_id,
            'book',
            data.width_px
          )
          await onAddBook({
            shelf_id: targetShelfId,
            kind: 'book',
            position: getNextPosition(targetShelfId),
            title: data.title,
            author: data.author,
            format: data.format,
            status: data.status,
            rating: 5,
            spine_color: data.spine_color,
            spine_text_color: data.spine_text_color,
            width_px: data.width_px,
            height_px: data.height_px,
            notes: '',
            favorite_quote: '',
            finished_date: null,
          })
        }}
        onAddTrinket={async (data: {
          shelf_id: string
          title: string
          trinket_preset?: TrinketPreset | null
          trinket_image_url?: string | null
          width_px: number
          height_px: number
        }) => {
          const targetShelfId = await resolveTargetShelf(
            data.shelf_id,
            'trinket',
            data.width_px
          )
          await onAddBook({
            shelf_id: targetShelfId,
            kind: 'trinket',
            position: getNextPosition(targetShelfId),
            title: data.title,
            author: '',
            format: 'fisico',
            status: 'lido',
            rating: 0,
            spine_color: '#FFFFFF',
            spine_text_color: '#24211E',
            width_px: data.width_px,
            height_px: data.height_px,
            notes: '',
            favorite_quote: '',
            trinket_preset: data.trinket_preset,
            trinket_image_url: data.trinket_image_url,
          })
        }}
      />
    </div>
  )
}
