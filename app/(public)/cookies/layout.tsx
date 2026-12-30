import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: "Cookiebeleid | Wake N' Bake",
  description: "Welke cookies deze website gebruikt en waarom.",
  alternates: { canonical: '/cookies' },
}

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
