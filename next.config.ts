import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Menufoto's die via het dashboard geüpload worden staan in Supabase Storage.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'emionhnjhjhrwdjqhywj.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
    // webp-only halves the transformations vs avif+webp (Vercel Hobby quota);
    // sources are now small, so the bandwidth gain from avif is negligible.
    formats: ['image/webp'],
    // Only the qualities actually requested (default 75 + hero's 90); drops unused 100.
    qualities: [75, 90],
    // Cache optimized images ~31 days so they aren't re-transformed on every miss.
    // NB: when replacing an image, use a new filename (or ?v=) so the cache busts.
    minimumCacheTTL: 2678400,
    // Fewer breakpoints = fewer generated variants per image (no 4K needed here).
    deviceSizes: [640, 828, 1080, 1920, 2048],
    imageSizes: [64, 128, 256, 384],
  },
  // Oude bestelroute (zonder betaling) is vervangen door /menu → /checkout
  async redirects() {
    return ['/order', '/checkout-options', '/order-checkout'].map((source) => ({
      source,
      destination: '/menu',
      permanent: true,
    }))
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      // Beheer- en afrekenpagina's horen niet in Google
      ...['/admin/:path*', '/checkout', '/order-success'].map((source) => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      })),
    ]
  },
}

export default nextConfig
