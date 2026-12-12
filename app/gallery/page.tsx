import { Metadata } from 'next'
import { NavigationServer } from '@/components/navigation-server'
import { GallerySection } from '@/components/gallery-section'
import { Footer } from '@/components/footer'
import { getCachedGalleryPhotos } from '@/lib/public-data'

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'Photo gallery showcasing professional and personal moments of Chiranjivi Poudel.',
  openGraph: {
  title: 'Gallery',
    description: 'Photo gallery showcasing professional and personal moments.',
  },
}

export default async function GalleryPage() {
  const photos = await getCachedGalleryPhotos()

  return (
    <>
      <NavigationServer />
      <main className="pt-20">
        <GallerySection initialImages={photos} />
      </main>
      <Footer />
    </>
  )
}
