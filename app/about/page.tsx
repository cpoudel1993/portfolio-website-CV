import { Metadata } from 'next'
import { NavigationServer } from '@/components/navigation-server'
import { AboutSection } from '@/components/about-section'
import { Footer } from '@/components/footer'
import { getCachedSiteSettings } from '@/lib/public-data'
import { mapSettingsToHomepageContent } from '@/lib/homepage-content'

export const metadata: Metadata = {
  title: 'About',
  description: 'A personal account of Chiranjivi Poudel’s civil engineering background, work in New Zealand and interest in digital technology.',
  openGraph: {
    title: 'About',
    description: 'Chiranjivi Poudel’s civil engineering background and interest in digital technology.',
  },
}

export default async function AboutPage() {
  const settings = await getCachedSiteSettings()
  const content = mapSettingsToHomepageContent(settings)

  return (
    <>
      <NavigationServer />
      <main className="pt-20">
        <AboutSection content={content} />
      </main>
      <Footer />
    </>
  )
}
