import { useEffect, useMemo, useRef, useState } from 'react'
import { Session } from '@supabase/supabase-js'
import {
  ActiveTab,
  ChatMessage,
  CustomSection,
  CustomSectionTemplate,
  DailyPhoto,
  MealEntry,
  Shelf,
  ShelfItem,
  WoodTheme,
} from './types'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import {
  customSectionsApi,
  mealsApi,
  photosApi,
  settingsApi,
  shelfItemsApi,
  shelvesApi,
} from './services/api'
import { chatApi, inferSenderName } from './services/chatApi'
import { Sidebar } from './components/Sidebar'
import { TopBarPlayer } from './components/TopBarPlayer'
import { SnowOverlay } from './components/SnowOverlay'
import { WhisperMessage, WhisperToast } from './components/WhisperToast'
import { NewSectionModal } from './components/NewSectionModal'
import { OpenBookModal } from './components/bookshelf/OpenBookModal'
import { HomePage } from './pages/HomePage'
import { BookshelfPage } from './pages/BookshelfPage'
import { MealsPage } from './pages/MealsPage'
import { GalleryPage } from './pages/GalleryPage'
import { ChatPage } from './pages/ChatPage'
import { DedicationPage } from './pages/DedicationPage'
import { CustomSectionPage } from './pages/CustomSectionPage'
import { LoginPage } from './pages/LoginPage'

export function App() {
  const [authChecking, setAuthChecking] = useState(isSupabaseConfigured)
  const [session, setSession] = useState<Session | null>(null)
  const [localAuthed, setLocalAuthed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ray_local_authed_v1') === 'true'
    } catch {
      return false
    }
  })

  const [activeTab, setActiveTab] = useState<ActiveTab>('home')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [newSectionModalOpen, setNewSectionModalOpen] = useState(false)

  const [shelves, setShelves] = useState<Shelf[]>([])
  const [items, setItems] = useState<ShelfItem[]>([])
  const [meals, setMeals] = useState<MealEntry[]>([])
  const [photos, setPhotos] = useState<DailyPhoto[]>([])
  const [customSections, setCustomSections] = useState<CustomSection[]>([])
  const [woodTheme, setWoodTheme] = useState<WoodTheme>(() =>
    settingsApi.getWoodTheme()
  )
  const [selectedBook, setSelectedBook] = useState<ShelfItem | null>(null)
  const [snowEnabled, setSnowEnabled] = useState(false)
  const [kindleWarmth, setKindleWarmth] = useState(false)
  const [whisper, setWhisper] = useState<WhisperMessage | null>(null)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [unreadChatCount, setUnreadChatCount] = useState(0)
  const [realtimeConnected, setRealtimeConnected] = useState(false)
  const [partnerTypingName, setPartnerTypingName] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const activeTabRef = useRef<ActiveTab>(activeTab)
  activeTabRef.current = activeTab
  const typingTimeoutRef = useRef<number | null>(null)
  const sendTypingRef = useRef<(id: string, name: string) => void>(() => {})

  const currentUserId = session?.user?.id || 'local-user'
  const currentUserEmail = session?.user?.email || 'lari@local'
  const currentUserName = inferSenderName(
    currentUserEmail,
    session?.user?.user_metadata?.name as string | undefined
  )

  const showWhisper = (title: string, text: string) => {
    setWhisper({ id: Date.now(), title, text })
  }

  const handleTrinketClick = (trinket: ShelfItem) => {
    switch (trinket.trinket_preset) {
      case 'mini-tree':
      case 'snow-globe':
        setSnowEnabled((prev) => {
          const next = !prev
          showWhisper(
            'Clima de Natal',
            next
              ? 'Neve suave ligada — o Natal fica ainda mais bonito com você, Ray.'
              : 'Neve guardada para quando der vontade de Natal de novo.'
          )
          return next
        })
        break
      case 'kindle':
        setKindleWarmth((prev) => {
          const next = !prev
          showWhisper(
            'Modo Kindle',
            next
              ? 'Luz quentinha ativada — perfeita para ler no silêncio.'
              : 'Luz quentinha do Kindle desligada.'
          )
          return next
        })
        break
      case 'vinyl':
        showWhisper(
          'folklore · Taylor Swift',
          '“I knew you’d linger like a tattoo kiss.” Aperta o play lá em cima quando quiser ouvir.'
        )
        break
      case 'star-mug':
        showWhisper(
          'Pausa quentinha',
          'Já tomou uma água ou um chazinho hoje, meu amor?'
        )
        break
      case 'teacup':
        showWhisper('Hora do chá', 'Chá quentinho, livro aberto e zero pressa.')
        break
      case 'candle':
        showWhisper('Vela de baunilha', 'Cheirinho de tarde calma e casa em paz.')
        break
      case 'plant':
        showWhisper('Respiro fundo', 'Um cantinho só seu, no seu ritmo.')
        break
      case 'cat':
        showWhisper('Gatinho quietinho', 'Miau baixinho para não atrapalhar sua leitura.')
        break
      default:
        showWhisper(
          trinket.title || 'Lembrança especial',
          'Um detalhezinho seu guardado com carinho na estante.'
        )
    }
  }

  const isAuthenticated = isSupabaseConfigured ? Boolean(session) : localAuthed

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setAuthChecking(false)
    })
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setAuthChecking(false)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    let active = true
    setLoading(true)
    Promise.all([
      shelvesApi.list(),
      shelfItemsApi.list(),
      mealsApi.list(),
      photosApi.list(),
      customSectionsApi.listSections(),
      chatApi.list(),
    ]).then(([s, it, m, p, cs, msgs]) => {
      if (!active) return
      setShelves(s)
      setItems(it)
      setMeals(m)
      setPhotos(p)
      setCustomSections(cs)
      setChatMessages(msgs)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [isAuthenticated])

  // Real-time subscription for "Bilhetes" chat (updates live with no F5)
  useEffect(() => {
    if (!isAuthenticated) return

    const sub = chatApi.subscribe({
      onInsert: (msg) => {
        setChatMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev
          return [...prev, msg]
        })
        if (
          msg.sender_id !== currentUserId &&
          activeTabRef.current !== 'chat'
        ) {
          setUnreadChatCount((c) => c + 1)
          showWhisper(
            'Novo bilhete',
            `${msg.sender_name || 'Alguém especial'} deixou um bilhete para você.`
          )
        }
      },
      onDelete: (id) => {
        setChatMessages((prev) => prev.filter((m) => m.id !== id))
      },
      onTyping: ({ sender_id, sender_name }) => {
        if (sender_id === currentUserId) return
        setPartnerTypingName(sender_name || 'Alguém')
        if (typingTimeoutRef.current) {
          window.clearTimeout(typingTimeoutRef.current)
        }
        typingTimeoutRef.current = window.setTimeout(() => {
          setPartnerTypingName(null)
        }, 2600)
      },
      onStatusChange: (connected) => {
        setRealtimeConnected(connected)
      },
    })

    sendTypingRef.current = sub.sendTyping

    return () => {
      sub.unsubscribe()
      if (typingTimeoutRef.current) {
        window.clearTimeout(typingTimeoutRef.current)
      }
    }
  }, [isAuthenticated, currentUserId])

  useEffect(() => {
    if (activeTab === 'chat') {
      setUnreadChatCount(0)
    }
  }, [activeTab])

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    } else {
      setLocalAuthed(false)
      try {
        localStorage.removeItem('ray_local_authed_v1')
      } catch {
        // ignore
      }
    }
  }

  const activeCustomSection = useMemo(() => {
    if (!activeTab.startsWith('custom:')) return null
    const id = activeTab.replace('custom:', '')
    return customSections.find((s) => s.id === id) || null
  }, [activeTab, customSections])

  const currentTitle = useMemo(() => {
    if (activeTab === 'home') return 'Início'
    if (activeTab === 'bookshelf') return 'Estante de Livros'
    if (activeTab === 'meals') return 'O que comi hoje'
    if (activeTab === 'gallery') return 'Galeria do Dia'
    if (activeTab === 'chat') return 'Bilhetes'
    if (activeTab === 'dedication') return 'De Lari para Ray'
    return activeCustomSection?.name || 'Cantinho da Ray'
  }, [activeTab, activeCustomSection])

  const handleChangeWoodTheme = (theme: WoodTheme) => {
    setWoodTheme(theme)
    settingsApi.setWoodTheme(theme)
  }

  const handleAddItem = async (item: Omit<ShelfItem, 'id'>) => {
    const created = await shelfItemsApi.create(item)
    setItems((prev) => [...prev, created])
  }

  const handleUpdateItem = async (id: string, patch: Partial<ShelfItem>) => {
    const updated = await shelfItemsApi.update(id, patch)
    if (updated) {
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)))
      setSelectedBook((prev) => (prev?.id === id ? updated : prev))
    }
  }

  const handleDeleteItem = async (id: string) => {
    await shelfItemsApi.remove(id)
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  const handleReorderItems = async (nextItems: ShelfItem[]) => {
    setItems(nextItems)
    await shelfItemsApi.saveOrder(nextItems)
  }

  const handleAddShelf = async (): Promise<Shelf> => {
    const created = await shelvesApi.create(
      `Prateleira ${shelves.length + 1}`,
      shelves.length
    )
    setShelves((prev) => [...prev, created])
    return created
  }

  const handleRemoveShelf = async (id: string) => {
    await shelvesApi.remove(id)
    setShelves((prev) => prev.filter((s) => s.id !== id))
    setItems((prev) => prev.filter((i) => i.shelf_id !== id))
  }

  const handleAddMeal = async (entry: Omit<MealEntry, 'id'>) => {
    const created = await mealsApi.create(entry)
    setMeals((prev) => [created, ...prev])
  }

  const handleDeleteMeal = async (id: string) => {
    await mealsApi.remove(id)
    setMeals((prev) => prev.filter((m) => m.id !== id))
  }

  const handleAddPhoto = async (photo: Omit<DailyPhoto, 'id'>) => {
    const created = await photosApi.create(photo)
    setPhotos((prev) => [created, ...prev])
  }

  const handleDeletePhoto = async (id: string) => {
    await photosApi.remove(id)
    setPhotos((prev) => prev.filter((p) => p.id !== id))
  }

  const handleSendChatMessage = async (body: string) => {
    const sent = await chatApi.send({
      sender_id: currentUserId,
      sender_email: currentUserEmail,
      sender_name: currentUserName,
      body,
    })
    if (sent) {
      setChatMessages((prev) =>
        prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]
      )
    }
  }

  const handleDeleteChatMessage = async (id: string) => {
    setChatMessages((prev) => prev.filter((m) => m.id !== id))
    await chatApi.remove(id)
  }

  const handleCreateSection = async (data: {
    name: string
    icon: string
    template: CustomSectionTemplate
  }) => {
    const created = await customSectionsApi.createSection({
      ...data,
      position: customSections.length,
    })
    setCustomSections((prev) => [...prev, created])
    setActiveTab(`custom:${created.id}`)
  }

  const handleDeleteSection = async (id: string) => {
    await customSectionsApi.removeSection(id)
    setCustomSections((prev) => prev.filter((s) => s.id !== id))
    if (activeTab === `custom:${id}`) {
      setActiveTab('home')
    }
  }

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-paper)] font-serif-book text-lg italic text-[var(--ink-muted)]">
        Preparando seu cantinho...
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <LoginPage
        onLocalLogin={() => {
          setLocalAuthed(true)
          try {
            localStorage.setItem('ray_local_authed_v1', 'true')
          } catch {
            // ignore
          }
        }}
      />
    )
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg-paper)] text-[var(--ink)]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        customSections={customSections}
        onOpenNewSection={() => setNewSectionModalOpen(true)}
        onDeleteSection={handleDeleteSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onTaylorThirteenClick={() =>
          showWhisper(
            'Easter egg nº 13',
            'O número da sorte da Taylor — e um fiozinho dourado que sempre me traz até você, Ray.'
          )
        }
        onSignOut={handleSignOut}
        unreadChatCount={unreadChatCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBarPlayer
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          currentTitle={currentTitle}
          snowEnabled={snowEnabled}
          onToggleSnow={() => setSnowEnabled((s) => !s)}
          kindleWarmth={kindleWarmth}
          onToggleKindleWarmth={() => {
            setKindleWarmth((prev) => {
              const next = !prev
              showWhisper(
                'Luz do Kindle',
                next
                  ? 'Luz quentinha ativada para descansar os olhos.'
                  : 'Luz natural restaurada.'
              )
              return next
            })
          }}
        />

        <main className="flex-1">
          {loading ? (
            <div className="flex h-64 items-center justify-center font-serif-book text-lg italic text-[var(--ink-muted)]">
              Preparando seu cantinho...
            </div>
          ) : (
            <div key={activeTab} className="page-turn-enter">
              {activeTab === 'home' && (
                <HomePage
                  items={items}
                  meals={meals}
                  photos={photos}
                  onNavigate={setActiveTab}
                  onOpenBook={setSelectedBook}
                  onToggleSnow={() => setSnowEnabled((s) => !s)}
                />
              )}

              {activeTab === 'bookshelf' && (
                <BookshelfPage
                  shelves={shelves}
                  items={items}
                  woodTheme={woodTheme}
                  onChangeWoodTheme={handleChangeWoodTheme}
                  onOpenBook={setSelectedBook}
                  onTrinketClick={handleTrinketClick}
                  onAddBook={handleAddItem}
                  onDeleteItem={handleDeleteItem}
                  onReorderItems={handleReorderItems}
                  onAddShelf={handleAddShelf}
                  onRemoveShelf={handleRemoveShelf}
                />
              )}

              {activeTab === 'meals' && (
                <MealsPage
                  meals={meals}
                  onAddMeal={handleAddMeal}
                  onDeleteMeal={handleDeleteMeal}
                />
              )}

              {activeTab === 'gallery' && (
                <GalleryPage
                  photos={photos}
                  onAddPhoto={handleAddPhoto}
                  onDeletePhoto={handleDeletePhoto}
                />
              )}

              {activeTab === 'chat' && (
                <ChatPage
                  messages={chatMessages}
                  currentUserId={currentUserId}
                  currentUserName={currentUserName}
                  realtimeConnected={realtimeConnected}
                  partnerTypingName={partnerTypingName}
                  onSendMessage={handleSendChatMessage}
                  onDeleteMessage={handleDeleteChatMessage}
                  onTyping={() =>
                    sendTypingRef.current(currentUserId, currentUserName)
                  }
                />
              )}

              {activeTab === 'dedication' && (
                <DedicationPage
                  snowEnabled={snowEnabled}
                  onToggleSnow={() => setSnowEnabled((s) => !s)}
                  onWhisper={showWhisper}
                />
              )}

              {activeCustomSection && (
                <CustomSectionPage section={activeCustomSection} />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Kindle Warm Reading Light gentle amber paper tint */}
      {kindleWarmth && (
        <div
          className="pointer-events-none fixed inset-0 z-40 bg-[#e6b973]/[0.11] mix-blend-multiply transition-opacity duration-500"
          aria-hidden="true"
        />
      )}

      <SnowOverlay active={snowEnabled} />
      <WhisperToast message={whisper} onDismiss={() => setWhisper(null)} />

      <OpenBookModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onUpdate={handleUpdateItem}
        onDelete={handleDeleteItem}
      />

      <NewSectionModal
        open={newSectionModalOpen}
        onClose={() => setNewSectionModalOpen(false)}
        onCreate={handleCreateSection}
      />
    </div>
  )
}

export default App
