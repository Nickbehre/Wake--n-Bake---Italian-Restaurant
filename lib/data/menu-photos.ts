// ============================================
// MENUKAARTEN (foto's) — single source of truth
// Gebruikt door de homepage én de menupagina.
// Nieuwe kaart? Gebruik een NIEUWE bestandsnaam:
// geoptimaliseerde afbeeldingen worden 31 dagen
// gecachet (zie next.config.ts).
// ============================================

import type { LocationId } from '@/lib/data/locations'

export interface MenuPhoto {
  src: string
  alt: string
  label: string
  color: string
}

export const SCHIACCIATA_MENU_PHOTOS: Record<LocationId, MenuPhoto[]> = {
  original: [
    { src: '/assets/menu/menu-pork-2027.jpg', alt: 'Schiacciata Pork Menu', label: 'Schiacciata — Pork', color: 'bg-crust' },
    { src: '/assets/menu/menu-beef-2027.jpg', alt: 'Schiacciata Beef Menu', label: 'Schiacciata — Beef', color: 'bg-crust' },
    { src: '/assets/menu/menu-veggie-fish-2027.jpg', alt: 'Schiacciata Vegetarian & Fish Menu', label: 'Schiacciata — Vegetarian & Fish', color: 'bg-crust' },
  ],
  express: [
    { src: '/assets/menu/menu-xpress-2027.jpg', alt: "Wake N' Bake Xpress Signature Schiacciata Menu", label: 'Xpress — Signature Schiacciata', color: 'bg-pistachio' },
  ],
}

export const TOGO_MENU_PHOTOS: MenuPhoto[] = [
  { src: '/assets/menu/schiacciatamenutogo.jpg', alt: 'Schiacciata To-Go Menu', label: 'Schiacciata To-Go', color: 'bg-pistachio' },
  { src: '/assets/menu/coffeeandsweetsmenu.jpg', alt: 'Coffee & Sweet Treats Menu', label: 'Coffee & Sweet Treats', color: 'bg-pistachio' },
]

export const MENU_PDF: Record<LocationId, string> = {
  original: '/assets/menu/wakenbake-menu-2027.pdf',
  express: '/assets/menu/wakenbake-xpress-menu-2027.pdf',
}
