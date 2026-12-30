import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: "Contact, openingstijden & catering | Wake N' Bake Amsterdam",
  description: "Vind ons aan de Vijzelstraat 93h en de Heisteeg 8 in Amsterdam. Openingstijden, route, telefoon en catering-aanvragen.",
  alternates: { canonical: '/contact' },
}

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
