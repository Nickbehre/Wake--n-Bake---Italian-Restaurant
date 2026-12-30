// Menukaarten = standaardkaarten + vervangingen uit het dashboard.
import { createAdminClient } from '@/lib/supabase/admin'
import {
  DEFAULT_MENU_PHOTOS,
  isMenuCardSlot,
  type MenuPhotoMap,
} from '@/lib/data/menu-photos'

/** Eén settings-rij per kaart, zodat uploads elkaar niet overschrijven */
export const MENU_PHOTO_KEY_PREFIX = 'menu_photo:'

export async function fetchMenuPhotos(): Promise<MenuPhotoMap> {
  const photos = { ...DEFAULT_MENU_PHOTOS }
  const { data, error } = await createAdminClient()
    .from('settings')
    .select('key, value')
    .like('key', `${MENU_PHOTO_KEY_PREFIX}%`)
  if (error) throw error

  for (const row of data ?? []) {
    const slot = row.key.slice(MENU_PHOTO_KEY_PREFIX.length)
    if (isMenuCardSlot(slot) && typeof row.value?.url === 'string') {
      photos[slot] = { ...photos[slot], src: row.value.url }
    }
  }
  return photos
}

/**
 * Voor statisch gegenereerde pagina's (ISR). Zonder database of tijdens de
 * build vallen we terug; daarna gooien we juist wél, zodat Next.js bij een
 * storing de laatst goede versie blijft tonen in plaats van oude gegevens.
 */
export async function forStaticPage<T>(load: () => Promise<T>, fallback: T): Promise<T> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return fallback
  try {
    return await load()
  } catch (error) {
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw error
    console.error('Menudata niet beschikbaar tijdens build:', error)
    return fallback
  }
}
