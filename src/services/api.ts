import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  CustomSection,
  CustomSectionEntry,
  DailyPhoto,
  MealEntry,
  Shelf,
  ShelfItem,
  WoodTheme,
} from '../types'
import {
  getInitialMeals,
  INITIAL_CUSTOM_SECTIONS,
  INITIAL_PHOTOS,
  INITIAL_SHELF_ITEMS,
  INITIAL_SHELVES,
} from './seedData'

const KEYS = {
  shelves: 'ray_shelves_v1',
  items: 'ray_shelf_items_v1',
  meals: 'ray_meals_v1',
  photos: 'ray_photos_v1',
  sections: 'ray_custom_sections_v1',
  sectionEntries: 'ray_custom_entries_v1',
  woodTheme: 'ray_wood_theme_v1',
}

function uid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Quota fallback silently ignored if localStorage is full
  }
}

/**
 * Uploads a data URL image to Supabase Storage (bucket: ray-media) when Supabase
 * is configured, or returns the data URL directly in local mode.
 */
export async function uploadImageDataUrl(
  dataUrl: string,
  folder: 'spines' | 'trinkets' | 'meals' | 'gallery' | 'custom'
): Promise<string> {
  if (!isSupabaseConfigured || !supabase) {
    return dataUrl
  }

  try {
    const res = await fetch(dataUrl)
    const blob = await res.blob()
    const ext = blob.type.includes('png') ? 'png' : 'jpg'
    const filePath = `${folder}/${uid()}.${ext}`

    const { error } = await supabase.storage
      .from('ray-media')
      .upload(filePath, blob, { contentType: blob.type, upsert: false })

    if (error) throw error

    const { data } = supabase.storage.from('ray-media').getPublicUrl(filePath)
    return data.publicUrl
  } catch {
    // Fallback to inline dataUrl if storage upload fails
    return dataUrl
  }
}

export const shelvesApi = {
  async list(): Promise<Shelf[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('shelves')
        .select('*')
        .order('position', { ascending: true })
      if (!error && data) {
        if (data.length === 0) {
          // Seed initial shelves on first connect
          const seeded: Shelf[] = []
          for (const s of INITIAL_SHELVES) {
            const { data: inserted } = await supabase
              .from('shelves')
              .insert({ title: s.title, position: s.position })
              .select()
              .single()
            if (inserted) seeded.push(inserted as Shelf)
          }
          return seeded
        }
        return data as Shelf[]
      }
    }
    const existing = readLocal<Shelf[] | null>(KEYS.shelves, null)
    if (!existing) {
      writeLocal(KEYS.shelves, INITIAL_SHELVES)
      return INITIAL_SHELVES
    }
    return existing
  },

  async create(title: string, position: number): Promise<Shelf> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('shelves')
        .insert({ title, position })
        .select()
        .single()
      if (!error && data) return data as Shelf
    }
    const shelves = readLocal<Shelf[]>(KEYS.shelves, INITIAL_SHELVES)
    const created: Shelf = { id: uid(), title, position }
    writeLocal(KEYS.shelves, [...shelves, created])
    return created
  },

  async remove(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('shelves').delete().eq('id', id)
      return
    }
    const shelves = readLocal<Shelf[]>(KEYS.shelves, INITIAL_SHELVES).filter(
      (s) => s.id !== id
    )
    const items = readLocal<ShelfItem[]>(KEYS.items, INITIAL_SHELF_ITEMS).filter(
      (i) => i.shelf_id !== id
    )
    writeLocal(KEYS.shelves, shelves)
    writeLocal(KEYS.items, items)
  },
}

export const shelfItemsApi = {
  async list(): Promise<ShelfItem[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('shelf_items')
        .select('*')
        .order('position', { ascending: true })
      if (!error && data) return data as ShelfItem[]
    }
    const existing = readLocal<ShelfItem[] | null>(KEYS.items, null)
    if (!existing) {
      writeLocal(KEYS.items, INITIAL_SHELF_ITEMS)
      return INITIAL_SHELF_ITEMS
    }
    return existing
  },

  async create(item: Omit<ShelfItem, 'id'>): Promise<ShelfItem> {
    const payload = { ...item }
    if (payload.spine_image_url?.startsWith('data:')) {
      payload.spine_image_url = await uploadImageDataUrl(
        payload.spine_image_url,
        'spines'
      )
    }
    if (payload.trinket_image_url?.startsWith('data:')) {
      payload.trinket_image_url = await uploadImageDataUrl(
        payload.trinket_image_url,
        'trinkets'
      )
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('shelf_items')
        .insert(payload)
        .select()
        .single()
      if (!error && data) return data as ShelfItem
    }

    const items = readLocal<ShelfItem[]>(KEYS.items, INITIAL_SHELF_ITEMS)
    const created: ShelfItem = { ...payload, id: uid() }
    writeLocal(KEYS.items, [...items, created])
    return created
  },

  async update(id: string, patch: Partial<ShelfItem>): Promise<ShelfItem | null> {
    const nextPatch = { ...patch }
    if (nextPatch.spine_image_url?.startsWith('data:')) {
      nextPatch.spine_image_url = await uploadImageDataUrl(
        nextPatch.spine_image_url,
        'spines'
      )
    }
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('shelf_items')
        .update({ ...nextPatch, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()
      if (!error && data) return data as ShelfItem
    }

    const items = readLocal<ShelfItem[]>(KEYS.items, INITIAL_SHELF_ITEMS)
    let updated: ShelfItem | null = null
    const next = items.map((item) => {
      if (item.id === id) {
        updated = { ...item, ...nextPatch }
        return updated
      }
      return item
    })
    writeLocal(KEYS.items, next)
    return updated
  },

  async saveOrder(items: ShelfItem[]): Promise<void> {
    writeLocal(KEYS.items, items)
    if (isSupabaseConfigured && supabase) {
      await Promise.all(
        items.map((item) =>
          supabase!
            .from('shelf_items')
            .update({ shelf_id: item.shelf_id, position: item.position })
            .eq('id', item.id)
        )
      )
    }
  },

  async remove(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('shelf_items').delete().eq('id', id)
      return
    }
    const items = readLocal<ShelfItem[]>(KEYS.items, INITIAL_SHELF_ITEMS).filter(
      (i) => i.id !== id
    )
    writeLocal(KEYS.items, items)
  },
}

export const mealsApi = {
  async list(): Promise<MealEntry[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('meals')
        .select('*')
        .order('meal_date', { ascending: false })
        .order('meal_time', { ascending: true })
      if (!error && data) return data as MealEntry[]
    }
    const existing = readLocal<MealEntry[] | null>(KEYS.meals, null)
    if (!existing) {
      const seeded = getInitialMeals()
      writeLocal(KEYS.meals, seeded)
      return seeded
    }
    return existing
  },

  async create(entry: Omit<MealEntry, 'id'>): Promise<MealEntry> {
    const payload = { ...entry }
    if (payload.image_url?.startsWith('data:')) {
      payload.image_url = await uploadImageDataUrl(payload.image_url, 'meals')
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('meals')
        .insert(payload)
        .select()
        .single()
      if (!error && data) return data as MealEntry
    }

    const meals = readLocal<MealEntry[]>(KEYS.meals, getInitialMeals())
    const created: MealEntry = { ...payload, id: uid() }
    writeLocal(KEYS.meals, [created, ...meals])
    return created
  },

  async remove(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('meals').delete().eq('id', id)
      return
    }
    const meals = readLocal<MealEntry[]>(KEYS.meals, []).filter((m) => m.id !== id)
    writeLocal(KEYS.meals, meals)
  },
}

export const photosApi = {
  async list(): Promise<DailyPhoto[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('daily_photos')
        .select('*')
        .order('photo_date', { ascending: false })
        .order('created_at', { ascending: false })
      if (!error && data) return data as DailyPhoto[]
    }
    return readLocal<DailyPhoto[]>(KEYS.photos, INITIAL_PHOTOS)
  },

  async create(photo: Omit<DailyPhoto, 'id'>): Promise<DailyPhoto> {
    const payload = { ...photo }
    if (payload.image_url.startsWith('data:')) {
      payload.image_url = await uploadImageDataUrl(payload.image_url, 'gallery')
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('daily_photos')
        .insert(payload)
        .select()
        .single()
      if (!error && data) return data as DailyPhoto
    }

    const photos = readLocal<DailyPhoto[]>(KEYS.photos, [])
    const created: DailyPhoto = { ...payload, id: uid() }
    writeLocal(KEYS.photos, [created, ...photos])
    return created
  },

  async remove(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('daily_photos').delete().eq('id', id)
      return
    }
    const photos = readLocal<DailyPhoto[]>(KEYS.photos, []).filter(
      (p) => p.id !== id
    )
    writeLocal(KEYS.photos, photos)
  },
}

export const customSectionsApi = {
  async listSections(): Promise<CustomSection[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('custom_sections')
        .select('*')
        .order('position', { ascending: true })
      if (!error && data) return data as CustomSection[]
    }
    return readLocal<CustomSection[]>(KEYS.sections, INITIAL_CUSTOM_SECTIONS)
  },

  async createSection(
    section: Omit<CustomSection, 'id'>
  ): Promise<CustomSection> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('custom_sections')
        .insert(section)
        .select()
        .single()
      if (!error && data) return data as CustomSection
    }
    const list = readLocal<CustomSection[]>(KEYS.sections, [])
    const created: CustomSection = { ...section, id: uid() }
    writeLocal(KEYS.sections, [...list, created])
    return created
  },

  async removeSection(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('custom_sections').delete().eq('id', id)
      return
    }
    const list = readLocal<CustomSection[]>(KEYS.sections, []).filter(
      (s) => s.id !== id
    )
    const entries = readLocal<CustomSectionEntry[]>(
      KEYS.sectionEntries,
      []
    ).filter((e) => e.section_id !== id)
    writeLocal(KEYS.sections, list)
    writeLocal(KEYS.sectionEntries, entries)
  },

  async listEntries(sectionId: string): Promise<CustomSectionEntry[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('custom_section_entries')
        .select('*')
        .eq('section_id', sectionId)
        .order('created_at', { ascending: false })
      if (!error && data) return data as CustomSectionEntry[]
    }
    return readLocal<CustomSectionEntry[]>(KEYS.sectionEntries, []).filter(
      (e) => e.section_id === sectionId
    )
  },

  async createEntry(
    entry: Omit<CustomSectionEntry, 'id' | 'created_at'>
  ): Promise<CustomSectionEntry> {
    const payload = { ...entry }
    if (payload.image_url?.startsWith('data:')) {
      payload.image_url = await uploadImageDataUrl(payload.image_url, 'custom')
    }
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('custom_section_entries')
        .insert(payload)
        .select()
        .single()
      if (!error && data) return data as CustomSectionEntry
    }
    const entries = readLocal<CustomSectionEntry[]>(KEYS.sectionEntries, [])
    const created: CustomSectionEntry = {
      ...payload,
      id: uid(),
      created_at: new Date().toISOString(),
    }
    writeLocal(KEYS.sectionEntries, [created, ...entries])
    return created
  },

  async toggleEntry(id: string, checked: boolean): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('custom_section_entries')
        .update({ checked })
        .eq('id', id)
      return
    }
    const entries = readLocal<CustomSectionEntry[]>(KEYS.sectionEntries, []).map(
      (e) => (e.id === id ? { ...e, checked } : e)
    )
    writeLocal(KEYS.sectionEntries, entries)
  },

  async removeEntry(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('custom_section_entries').delete().eq('id', id)
      return
    }
    const entries = readLocal<CustomSectionEntry[]>(
      KEYS.sectionEntries,
      []
    ).filter((e) => e.id !== id)
    writeLocal(KEYS.sectionEntries, entries)
  },
}

export const settingsApi = {
  getWoodTheme(): WoodTheme {
    return readLocal<WoodTheme>(KEYS.woodTheme, 'espresso')
  },
  setWoodTheme(theme: WoodTheme): void {
    writeLocal(KEYS.woodTheme, theme)
    if (isSupabaseConfigured && supabase) {
      void supabase
        .from('site_settings')
        .upsert({ key: 'wood_theme', value: { theme } })
    }
  },
}
