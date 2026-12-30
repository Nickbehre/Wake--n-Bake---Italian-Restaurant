import { NextRequest, NextResponse } from 'next/server'
import { DEFAULT_LOCATION, isValidLocationId } from '@/lib/data/locations'
import { DEFAULT_MENU_PHOTOS, SCHIACCIATA_SLOTS } from '@/lib/data/menu-photos'
import { fetchMenuPhotos } from '@/lib/server/menu-photos'
import { jpegsToPdf } from '@/lib/server/jpeg-pdf'

/**
 * GET /api/menu-pdf?loc=original|express
 * Bouwt de PDF uit de actuele menukaarten, zodat hij nooit achterloopt op
 * wat er in het dashboard is geüpload.
 */
export async function GET(request: NextRequest) {
  const loc = request.nextUrl.searchParams.get('loc')
  const locationId = isValidLocationId(loc) ? loc : DEFAULT_LOCATION
  try {
    const photos = process.env.NEXT_PUBLIC_SUPABASE_URL ? await fetchMenuPhotos() : DEFAULT_MENU_PHOTOS
    const images = await Promise.all(
      SCHIACCIATA_SLOTS[locationId].map(async (slot) => {
        const res = await fetch(new URL(photos[slot].src, request.nextUrl.origin))
        if (!res.ok) throw new Error(`${photos[slot].src}: ${res.status}`)
        return Buffer.from(await res.arrayBuffer())
      })
    )
    const name = locationId === 'express' ? 'wakenbake-xpress-menu.pdf' : 'wakenbake-menu.pdf'
    return new NextResponse(new Uint8Array(jpegsToPdf(images)), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${name}"`,
        'Cache-Control': 'public, s-maxage=300',
      },
    })
  } catch (error) {
    console.error('Error building menu PDF:', error)
    return NextResponse.json({ error: 'Menu PDF unavailable' }, { status: 502 })
  }
}
