import type { Metadata } from 'next'
import { Montserrat, Lato, Lobster, Playfair_Display, Oswald } from 'next/font/google'
import { LOCATIONS, toOpeningHoursSchema } from '@/lib/data/locations'
import { SITE_URL } from '@/lib/data/site'
import './globals.css'

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
})

const lato = Lato({
  weight: ['300', '400', '700'],
  subsets: ['latin'],
  variable: '--font-lato',
  display: 'swap',
})

const lobster = Lobster({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-lobster',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const oswald = Oswald({
  subsets: ['latin'],
  variable: '--font-oswald',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Wake N' Bake Panificio | Authentieke Italiaanse Bakkerij in Amsterdam",
  description:
    "Geniet van vers gebakken focaccia, schiacciata en Italiaanse specialiteiten. Twee locaties in hartje Amsterdam: Vijzelstraat 93h en Wake N' Bake Xpress aan de Heisteeg (bij het Spui).",
  keywords:
    'italiaans brood amsterdam, focaccia amsterdam, schiacciata, panificio, bakkerij vijzelstraat, wake n bake xpress, heisteeg, centrum amsterdam',
  openGraph: {
    title: "Wake N' Bake Panificio | Vers Italiaans Brood",
    description: 'Authentieke Italiaanse bakkerij in Amsterdam',
    url: SITE_URL,
    siteName: "Wake N' Bake Panificio",
    locale: 'nl_NL',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Wake N' Bake Panificio",
    description: 'Authentieke Italiaanse bakkerij in Amsterdam',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="nl" suppressHydrationWarning>
      <head>
        {/* LocalBusiness-schema voor BEIDE filialen, gegenereerd uit lib/data/locations.ts */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              (['original', 'express'] as const).map((id) => {
                const loc = LOCATIONS[id]
                return {
                  '@context': 'https://schema.org',
                  '@type': 'Bakery',
                  '@id': `${SITE_URL}/#${id}`,
                  name: loc.name,
                  description:
                    id === 'express'
                      ? "Wake N' Bake Xpress — de nieuwe tweede locatie van de authentieke Italiaanse bakkerij, in het centrum van Amsterdam (Heisteeg, bij het Spui)"
                      : 'Authentieke Italiaanse bakkerij in Amsterdam',
                  address: {
                    '@type': 'PostalAddress',
                    streetAddress: loc.address.street,
                    addressLocality: loc.address.city,
                    postalCode: loc.address.postalCode,
                    addressCountry: 'NL',
                  },
                  geo: {
                    '@type': 'GeoCoordinates',
                    latitude: loc.geo.lat,
                    longitude: loc.geo.lng,
                  },
                  telephone: loc.phone,
                  url:
                    id === 'express'
                      ? `${SITE_URL}/?loc=express`
                      : SITE_URL,
                  image: `${SITE_URL}/assets/hero/hero-1.jpeg`,
                  hasMenu: `${SITE_URL}/menu`,
                  servesCuisine: 'Italian',
                  priceRange: '€€',
                  openingHoursSpecification: toOpeningHoursSchema(loc),
                  sameAs: [
                    'https://www.instagram.com/wakenbake.nl/',
                    'https://www.tripadvisor.com/wakenbakepanificio',
                  ],
                }
              })
            ),
          }}
        />
      </head>
      <body
        className={`${montserrat.variable} ${lato.variable} ${lobster.variable} ${playfair.variable} ${oswald.variable} font-lato antialiased`}
      >
        {children}
      </body>
    </html>
  )
}
