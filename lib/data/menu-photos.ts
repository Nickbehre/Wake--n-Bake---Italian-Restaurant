// ============================================
// MENUKAARTEN (foto's) — single source of truth
// Dit zijn de standaardkaarten. Het dashboard
// (Menu cards) kan elke kaart vervangen; die
// vervanging staat in de settings-tabel en wordt
// in lib/server/menu-photos.ts erover gelegd.
// Client-safe: geen server-imports.
// ============================================

import type { LocationId } from '@/lib/data/locations'

export interface MenuPhoto {
  src: string
  alt: string
  label: string
  color: string
}

export const MENU_CARD_SLOTS = ['pork', 'beef', 'veggie-fish', 'xpress', 'togo', 'coffee'] as const
export type MenuCardSlot = (typeof MENU_CARD_SLOTS)[number]
export type MenuPhotoMap = Record<MenuCardSlot, MenuPhoto>

export function isMenuCardSlot(value: unknown): value is MenuCardSlot {
  return MENU_CARD_SLOTS.includes(value as MenuCardSlot)
}

export const DEFAULT_MENU_PHOTOS: MenuPhotoMap = {
  pork: { src: '/assets/menu/menu-pork-2027.jpg', alt: 'Schiacciata Pork Menu', label: 'Schiacciata — Pork', color: 'bg-crust' },
  beef: { src: '/assets/menu/menu-beef-2027.jpg', alt: 'Schiacciata Beef Menu', label: 'Schiacciata — Beef', color: 'bg-crust' },
  'veggie-fish': { src: '/assets/menu/menu-veggie-fish-2027.jpg', alt: 'Schiacciata Vegetarian & Fish Menu', label: 'Schiacciata — Vegetarian & Fish', color: 'bg-crust' },
  xpress: { src: '/assets/menu/menu-xpress-2027.jpg', alt: "Wake N' Bake Xpress Signature Schiacciata Menu", label: 'Xpress — Signature Schiacciata', color: 'bg-pistachio' },
  togo: { src: '/assets/menu/schiacciatamenutogo.jpg', alt: 'Schiacciata To-Go Menu', label: 'Schiacciata To-Go', color: 'bg-pistachio' },
  coffee: { src: '/assets/menu/coffeeandsweetsmenu.jpg', alt: 'Coffee & Sweet Treats Menu', label: 'Coffee & Sweet Treats', color: 'bg-pistachio' },
}

/** Welke schiacciata-kaarten horen bij welk filiaal (ook de inhoud van de PDF) */
export const SCHIACCIATA_SLOTS: Record<LocationId, MenuCardSlot[]> = {
  original: ['pork', 'beef', 'veggie-fish'],
  express: ['xpress'],
}

export const TOGO_SLOTS: MenuCardSlot[] = ['togo', 'coffee']
