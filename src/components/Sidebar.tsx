import {
  BookOpen,
  Bookmark,
  Camera,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Feather,
  Heart,
  Home,
  Images,
  Library,
  LogOut,
  Mail,
  Plus,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react'
import { ActiveTab, CustomSection } from '../types'
import { InstallAppButton } from './InstallAppButton'

export const SECTION_ICONS: Record<string, typeof Bookmark> = {
  bookmark: Bookmark,
  feather: Feather,
  heart: Heart,
  coffee: Coffee,
  sparkles: Sparkles,
  checklist: CheckSquare,
  images: Images,
  book: BookOpen,
}

interface SidebarProps {
  activeTab: ActiveTab
  onSelectTab: (tab: ActiveTab) => void
  customSections: CustomSection[]
  onOpenNewSection: () => void
  onDeleteSection: (id: string) => void
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  onTaylorThirteenClick: () => void
  onSignOut: () => void
  unreadChatCount: number
}

const BUILT_IN_ITEMS: { id: ActiveTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'bookshelf', label: 'Estante de Livros', icon: Library },
  { id: 'meals', label: 'O que comi hoje', icon: Utensils },
  { id: 'gallery', label: 'Galeria do Dia', icon: Camera },
  { id: 'chat', label: 'Bilhetes', icon: Mail },
  { id: 'dedication', label: 'De Lari para Ray', icon: Heart },
]

export function Sidebar({
  activeTab,
  onSelectTab,
  customSections,
  onOpenNewSection,
  onDeleteSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onTaylorThirteenClick,
  onSignOut,
  unreadChatCount,
}: SidebarProps) {
  const handleSelect = (tab: ActiveTab) => {
    onSelectTab(tab)
    onCloseMobile()
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--bg-linen)]/70">
      <div>
        {/* Brand header */}
        <div className="flex h-14 items-center justify-between border-b border-[var(--line)] px-4">
          {!collapsed && (
            <button
              type="button"
              onClick={() => handleSelect('home')}
              className="flex items-center gap-2.5 text-left"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--sage-soft)] text-[var(--sage)]">
                <BookOpen className="h-3.5 w-3.5" strokeWidth={1.7} />
              </span>
              <span className="font-serif-book text-xl tracking-tight text-[var(--ink)]">
                Cantinho da Ray
              </span>
            </button>
          )}
          {collapsed && (
            <button
              type="button"
              onClick={() => handleSelect('home')}
              className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-[var(--sage-soft)] text-[var(--sage)]"
              title="Cantinho da Ray"
            >
              <BookOpen className="h-4 w-4" strokeWidth={1.7} />
            </button>
          )}

          <button
            type="button"
            onClick={onCloseMobile}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-soft)] hover:bg-[var(--bg-paper)] md:hidden"
            aria-label="Fechar menu"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* Built-in navigation */}
        <nav className="space-y-1 p-3" aria-label="Navegação principal">
          {BUILT_IN_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={collapsed ? item.label : undefined}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-[var(--bg-sheet)] font-medium text-[var(--ink)] ring-1 ring-[var(--line)]'
                    : 'text-[var(--ink-soft)] hover:bg-[var(--bg-paper)]/80 hover:text-[var(--ink)]'
                } ${collapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? 'text-[var(--sage)]'
                      : 'text-[var(--ink-muted)] group-hover:text-[var(--ink-soft)]'
                  }`}
                  strokeWidth={1.7}
                />
                {!collapsed && (
                  <span className="flex-1 truncate text-left">{item.label}</span>
                )}
                {item.id === 'chat' && unreadChatCount > 0 && (
                  <span
                    className="inline-flex h-2 w-2 shrink-0 rounded-full bg-[var(--sage)]"
                    aria-label={`${unreadChatCount} bilhetes novos`}
                  />
                )}
              </button>
            )
          })}

          {/* Custom sections */}
          {customSections.length > 0 && (
            <div className="pt-4">
              {!collapsed && (
                <div className="px-3 pb-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                  Minhas seções
                </div>
              )}
              <div className="space-y-1">
                {customSections.map((sec) => {
                  const Icon = SECTION_ICONS[sec.icon] || Bookmark
                  const tabId: ActiveTab = `custom:${sec.id}`
                  const isActive = activeTab === tabId
                  return (
                    <div
                      key={sec.id}
                      className={`group flex items-center rounded-xl transition-colors ${
                        isActive
                          ? 'bg-[var(--bg-sheet)] ring-1 ring-[var(--line)]'
                          : 'hover:bg-[var(--bg-paper)]/80'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelect(tabId)}
                        title={collapsed ? sec.name : undefined}
                        className={`flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-sm ${
                          isActive
                            ? 'font-medium text-[var(--ink)]'
                            : 'text-[var(--ink-soft)] group-hover:text-[var(--ink)]'
                        } ${collapsed ? 'justify-center px-2' : ''}`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive
                              ? 'text-[var(--sage)]'
                              : 'text-[var(--ink-muted)]'
                          }`}
                          strokeWidth={1.7}
                        />
                        {!collapsed && (
                          <span className="truncate">{sec.name}</span>
                        )}
                      </button>
                      {!collapsed && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onDeleteSection(sec.id)
                          }}
                          className="mr-1.5 hidden h-6 w-6 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--bg-linen)] hover:text-[#9c4a40] group-hover:inline-flex"
                          title="Remover seção"
                          aria-label={`Remover seção ${sec.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Add new section button */}
          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                onCloseMobile()
                onOpenNewSection()
              }}
              title={collapsed ? 'Nova seção' : undefined}
              className={`flex w-full items-center gap-2.5 rounded-xl border border-dashed border-[var(--line-strong)] px-3 py-2 text-sm text-[var(--ink-soft)] transition-colors hover:border-[var(--sage)] hover:bg-[var(--bg-sheet)] hover:text-[var(--sage)] ${
                collapsed ? 'justify-center px-2' : ''
              }`}
            >
              <Plus className="h-4 w-4 shrink-0" strokeWidth={1.7} />
              {!collapsed && <span>Nova seção</span>}
            </button>
          </div>
        </nav>
      </div>

      {/* Footer collapse button (desktop) */}
      <div className="border-t border-[var(--line)] p-3">
        {!collapsed && (
          <button
            type="button"
            onClick={onTaylorThirteenClick}
            className="mb-2 block w-full rounded-lg px-2 py-1 text-left font-serif-book text-xs italic text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-paper)] hover:text-[var(--ink-soft)]"
            title="Clique se você conhece essa letra..."
          >
            “One single thread of gold tied me to you.”
          </button>
        )}
        <InstallAppButton collapsed={collapsed} />

        <button
          type="button"
          onClick={onSignOut}
          title={collapsed ? 'Sair' : undefined}
          className={`mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-paper)] hover:text-[#8f493e] ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
          {!collapsed && <span>Sair</span>}
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden w-full items-center justify-center gap-2 rounded-lg py-1.5 text-xs text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-paper)] hover:text-[var(--ink)] md:flex"
          aria-label={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
              <span>Recolher menu</span>
            </>
          )}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[var(--line)] transition-all duration-200 md:block ${
          collapsed ? 'w-[68px]' : 'w-[248px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#24211e]/25 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[264px] border-r border-[var(--line)] bg-[var(--bg-paper)]">
            {navContent}
          </aside>
        </div>
      )}
    </>
  )
}
