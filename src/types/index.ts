export type WoodTheme = 'espresso' | 'walnut' | 'oak' | 'chalk'

export type BookFormat = 'fisico' | 'kindle'
export type BookStatus = 'lendo' | 'lido' | 'quero_ler'
export type ShelfItemKind = 'book' | 'trinket'

export type TrinketPreset =
  | 'star-mug'
  | 'kindle'
  | 'plant'
  | 'candle'
  | 'frame'
  | 'teacup'
  | 'vinyl'
  | 'cat'
  | 'mini-tree'
  | 'snow-globe'

export interface Shelf {
  id: string
  title: string
  position: number
}

export interface ShelfItem {
  id: string
  shelf_id: string
  kind: ShelfItemKind
  position: number
  title: string
  author: string
  format: BookFormat
  status: BookStatus
  rating: number
  spine_color: string
  spine_text_color: string
  spine_image_url?: string | null
  width_px: number
  height_px: number
  notes: string
  favorite_quote: string
  finished_date?: string | null
  trinket_preset?: TrinketPreset | null
  trinket_image_url?: string | null
}

export type MealCategory = 'cafe' | 'almoco' | 'lanche' | 'jantar' | 'docinho'

export interface MealEntry {
  id: string
  meal_date: string // YYYY-MM-DD
  meal_time: string // HH:mm
  category: MealCategory
  title: string
  notes: string
  rating: number
  image_url?: string | null
}

export interface DailyPhoto {
  id: string
  photo_date: string // YYYY-MM-DD
  photo_time: string // HH:mm
  caption: string
  image_url: string
}

export type CustomSectionTemplate = 'notes' | 'checklist' | 'gallery'

export interface CustomSection {
  id: string
  name: string
  icon: string
  template: CustomSectionTemplate
  position: number
}

export interface CustomSectionEntry {
  id: string
  section_id: string
  title: string
  content: string
  checked: boolean
  image_url?: string | null
  entry_date: string
  created_at: string
}

export interface ChatMessage {
  id: string
  sender_id: string
  sender_email: string
  sender_name: string
  body: string
  created_at: string
}

export type BuiltInTab =
  | 'home'
  | 'bookshelf'
  | 'meals'
  | 'gallery'
  | 'chat'
  | 'dedication'
export type ActiveTab = BuiltInTab | `custom:${string}`
