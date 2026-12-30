'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Loader2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import type { MenuCardSlot, MenuPhotoMap } from '@/lib/data/menu-photos'

const GROUPS: { title: string; slots: { id: MenuCardSlot; name: string }[] }[] = [
  {
    title: 'Panificio (Vijzelstraat)',
    slots: [
      { id: 'pork', name: 'Pork' },
      { id: 'beef', name: 'Beef' },
      { id: 'veggie-fish', name: 'Vegetarian & Fish' },
    ],
  },
  { title: 'Xpress (Heisteeg)', slots: [{ id: 'xpress', name: 'Xpress Signature' }] },
  {
    title: 'Shown for both locations',
    slots: [
      { id: 'togo', name: 'Schiacciata To-Go' },
      { id: 'coffee', name: 'Coffee & Sweet Treats' },
    ],
  },
]

/** Altijd naar JPEG van max. 2000px: leesbaar, licht en bruikbaar in de PDF */
async function toJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  for (const quality of [0.88, 0.75, 0.6]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', quality))
    if (blob && blob.size < 1.1 * 1024 * 1024) return blob
  }
  throw new Error('This image is too large')
}

export default function AdminMenuCardsPage() {
  const [photos, setPhotos] = useState<MenuPhotoMap | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [busy, setBusy] = useState<MenuCardSlot | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const target = useRef<MenuCardSlot | null>(null)

  useEffect(() => {
    fetch('/api/admin/menu/cards')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setPhotos(data.photos))
      .catch(() => setLoadFailed(true))
  }, [])

  async function replace(slot: MenuCardSlot, file: File) {
    setBusy(slot)
    try {
      const blob = await toJpeg(file).catch((e) => {
        throw new Error(e?.message === 'This image is too large' ? e.message : 'This file is not a readable image (use JPG or PNG)')
      })
      const body = new FormData()
      body.append('slot', slot)
      body.append('file', new File([blob], `${slot}.jpg`, { type: 'image/jpeg' }))
      const res = await fetch('/api/admin/menu/cards', { method: 'POST', body })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      setPhotos((prev) => prev && { ...prev, [slot]: { ...prev[slot], src: data.url } })
      toast.success('Menu card updated on the website')
    } catch (err: any) {
      toast.error(err.message || 'Upload failed')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="max-w-5xl">
      <h1 className="font-oswald text-3xl uppercase tracking-wider text-espresso mb-2">Menu cards</h1>
      <p className="font-lato text-gray-600 mb-8">
        These are the menu pictures on the website and in the PDF download. Upload a new picture (JPG or PNG,
        portrait A4) to replace a card. Prices for online ordering are changed separately, under Menu.
      </p>

      {loadFailed && <p className="font-lato text-red-600">Could not load the menu cards. Refresh the page to try again.</p>}
      {!photos && !loadFailed && <Loader2 className="w-6 h-6 animate-spin text-gray-400" />}

      {photos &&
        GROUPS.map((group) => (
          <section key={group.title} className="mb-10">
            <h2 className="font-oswald uppercase text-sm tracking-wider text-gray-500 mb-3">{group.title}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {group.slots.map(({ id, name }) => (
                <div key={id} className="bg-white rounded-xl shadow-sm p-3">
                  <a href={photos[id].src} target="_blank" rel="noopener noreferrer" className="relative block aspect-[5/7] rounded-lg overflow-hidden bg-gray-100">
                    <Image src={photos[id].src} alt={`Current card: ${name}`} fill className="object-cover" sizes="(max-width: 768px) 45vw, 300px" />
                  </a>
                  <p className="font-oswald uppercase text-sm tracking-wider text-espresso mt-3 mb-2">{name}</p>
                  <button
                    onClick={() => { target.current = id; inputRef.current?.click() }}
                    disabled={busy !== null}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 border border-gray-300 rounded-lg font-oswald uppercase text-xs tracking-wider text-espresso hover:border-tomato transition disabled:opacity-50"
                  >
                    {busy === id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    {busy === id ? 'Uploading' : 'Replace'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file && target.current) replace(target.current, file)
          e.target.value = ''
        }}
      />
    </div>
  )
}
