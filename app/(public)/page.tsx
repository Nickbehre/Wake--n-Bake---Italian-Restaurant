import type { Metadata } from 'next'
import HeroSection from '@/components/home/HeroSection'
import USPSection from '@/components/home/USPSection'
import StorySection from '@/components/home/StorySection'
import ExpressSection from '@/components/home/ExpressSection'
import MenuSection from '@/components/home/MenuSection'
import ReviewsSection from '@/components/home/ReviewsSection'
import LocationSection from '@/components/home/LocationSection'
import CTASection from '@/components/home/CTASection'
import { DEFAULT_MENU_PHOTOS } from '@/lib/data/menu-photos'
import { fetchMenuPhotos, forStaticPage } from '@/lib/server/menu-photos'

export const metadata: Metadata = { alternates: { canonical: '/' } }

// Vervangen menukaarten verschijnen direct (revalidatePath bij upload)
export const revalidate = 300

export default async function HomePage() {
  const photos = await forStaticPage(fetchMenuPhotos, DEFAULT_MENU_PHOTOS)

  return (
    <div className="bg-flour">
      <HeroSection />
      <StorySection />
      <ExpressSection />
      <USPSection />
      <MenuSection photos={photos} />
      <ReviewsSection />
      <LocationSection />
      <CTASection />
    </div>
  )
}
