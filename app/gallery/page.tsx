import { Metadata } from 'next'
import { NavigationServer } from '@/components/navigation-server'
import { GalleryTabs } from '@/components/gallery-tabs'
import { Footer } from '@/components/footer'

export const metadata: Metadata = {
  title: 'Gallery & Video Gallery | Chiranjivi Poudel',
  description:
    'Photo and video gallery showcasing professional and personal moments of Chiranjivi Poudel.',
  openGraph: {
  title: 'Gallery & Video Gallery',
    description: 'Photography and video gallery showcasing professional and personal moments.',
  },
}

export default function GalleryPage() {
  return (
    <>
      <NavigationServer />
      <main className="pt-20">
        <GalleryTabs />
      </main>
      <Footer />
    </>
  )
}
