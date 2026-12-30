import type { Metadata } from 'next'
import MenuPageContent from '@/components/menu/MenuPageContent'
import { fetchMenu } from '@/lib/data/menu-db'
import { DEFAULT_MENU_PHOTOS } from '@/lib/data/menu-photos'
import type { MenuCategoryPayload } from '@/lib/data/menu-types'
import { SITE_URL } from '@/lib/data/site'
import { fetchMenuPhotos, forStaticPage } from '@/lib/server/menu-photos'

export const metadata: Metadata = {
  title: "Menu & prijzen | Schiacciata Amsterdam | Wake N' Bake",
  description:
    "Bekijk het menu van Wake N' Bake: schiacciata met porchetta, mortadella, rosbief, vis of vegetarisch, plus koffie en dolci. Vers belegd in hartje Amsterdam.",
  alternates: { canonical: '/menu' },
}

// Gerechten staan zo direct in de HTML (Google); de browser haalt daarna
// altijd nog de actuele versie op.
export const revalidate = 300

function menuSchema(categories: MenuCategoryPayload[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    name: "Wake N' Bake Panificio menu",
    url: `${SITE_URL}/menu`,
    hasMenuSection: categories
      .filter((c) => c.products.length > 0 && (!c.available_at || c.available_at.includes('original')))
      .map((c) => ({
        '@type': 'MenuSection',
        name: c.name_nl || c.name_en,
        hasMenuItem: c.products
          .filter((p) => !p.available_at || p.available_at.includes('original'))
          .map((p) => ({
            '@type': 'MenuItem',
            name: p.name_nl || p.name_en,
            description: p.description_nl || p.description_en || undefined,
            offers: { '@type': 'Offer', price: Number(p.price).toFixed(2), priceCurrency: 'EUR' },
          })),
      })),
  }
}

export default async function MenuPage() {
  const [categories, photos] = await Promise.all([
    forStaticPage<MenuCategoryPayload[] | null>(() => fetchMenu(false), null),
    forStaticPage(fetchMenuPhotos, DEFAULT_MENU_PHOTOS),
  ])

  return (
    <>
      {categories && (
        <script
          type="application/ld+json"
          // '<' escapen: teksten komen uit het dashboard
          dangerouslySetInnerHTML={{ __html: JSON.stringify(menuSchema(categories)).replace(/</g, '\\u003c') }}
        />
      )}
      <MenuPageContent initialMenu={categories} photos={photos} />
    </>
  )
}
