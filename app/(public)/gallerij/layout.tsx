import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: "Foto's van onze schiacciata en winkel | Wake N' Bake",
  description: "Bekijk foto's van onze schiacciata, dolci en winkels in Amsterdam.",
  alternates: { canonical: '/gallerij' },
}

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
