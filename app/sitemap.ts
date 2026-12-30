import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/data/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/menu', '/contact', '/over-ons', '/gallerij', '/privacy', '/cookies'].map((path) => ({
    url: `${SITE_URL}${path}`,
  }))
}
