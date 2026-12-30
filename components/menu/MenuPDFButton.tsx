'use client'

import { Download } from 'lucide-react'
import { useLocation } from '@/lib/context/LocationContext'
import { MENU_PDF } from '@/lib/data/menu-photos'

export default function MenuPDFButton() {
  const { locationId } = useLocation()
  return (
    <a
      href={MENU_PDF[locationId]}
      download
      className="inline-flex items-center gap-2 border-2 border-espresso text-espresso hover:bg-espresso hover:text-white font-montserrat font-bold px-6 py-3 rounded-full transition-all duration-300"
    >
      <Download className="w-5 h-5" />
      DOWNLOAD MENU (PDF)
    </a>
  )
}
