import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: "Over ons | Italiaanse bakkers in Amsterdam | Wake N' Bake",
  description: "Het verhaal achter Wake N' Bake Panificio: authentieke Italiaanse schiacciata en focaccia, dagelijks vers in hartje Amsterdam.",
  alternates: { canonical: '/over-ons' },
}

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
