import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: "Privacybeleid | Wake N' Bake",
  description: "Hoe Wake N' Bake met je persoonsgegevens omgaat.",
  alternates: { canonical: '/privacy' },
}

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
