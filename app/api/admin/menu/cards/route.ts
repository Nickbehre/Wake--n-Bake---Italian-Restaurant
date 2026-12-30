import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import { verifyAdmin } from '@/lib/auth/admin'
import { isMenuCardSlot } from '@/lib/data/menu-photos'
import { fetchMenuPhotos, MENU_PHOTO_KEY_PREFIX } from '@/lib/server/menu-photos'

const MAX_BYTES = 1.2 * 1024 * 1024 // de PDF bundelt 3 kaarten (Vercel-limiet ~4,5 MB)
const BUCKET = 'menu-images'

export async function GET() {
  const auth = await verifyAdmin()
  if (auth.error) return auth.error
  try {
    return NextResponse.json({ photos: await fetchMenuPhotos() })
  } catch (error) {
    console.error('Error fetching menu cards:', error)
    return NextResponse.json({ error: 'Failed to load menu cards' }, { status: 500 })
  }
}

/** POST — vervang één menukaart. Alleen JPEG: het dashboard zet alles om. */
export async function POST(request: NextRequest) {
  const auth = await verifyAdmin()
  if (auth.error) return auth.error

  const formData = await request.formData()
  const slot = formData.get('slot')
  const file = formData.get('file')

  if (!isMenuCardSlot(slot)) {
    return NextResponse.json({ error: 'Unknown menu card' }, { status: 400 })
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Image too large' }, { status: 400 })
  }
  const bytes = Buffer.from(await file.arrayBuffer())
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return NextResponse.json({ error: 'Only JPEG images are allowed' }, { status: 400 })
  }

  const admin = createAdminClient()
  const key = MENU_PHOTO_KEY_PREFIX + slot
  const { data: previous } = await admin.from('settings').select('value').eq('key', key).maybeSingle()

  // Unieke naam per upload: geoptimaliseerde afbeeldingen worden lang gecachet
  const path = `cards/${slot}-${Date.now()}.jpg`
  const { error: uploadError } = await admin.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false })
  if (uploadError) {
    console.error('Error uploading menu card:', uploadError)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }

  const url = admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
  const { error: saveError } = await admin
    .from('settings')
    .upsert({ key, value: { url, path }, updated_at: new Date().toISOString() })
  if (saveError) {
    console.error('Error saving menu card:', saveError)
    await admin.storage.from(BUCKET).remove([path])
    return NextResponse.json({ error: 'Save failed' }, { status: 500 })
  }

  if (previous?.value?.path) await admin.storage.from(BUCKET).remove([previous.value.path])

  revalidatePath('/')
  revalidatePath('/menu')
  return NextResponse.json({ url })
}
