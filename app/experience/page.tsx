import type { Metadata } from 'next'
import { NavigationServer } from '@/components/navigation-server'
import { ExperienceSection } from '@/components/experience-section'
import { Footer } from '@/components/footer'
import { getCachedExperiences } from '@/lib/public-data'

export const metadata: Metadata = {
  title: 'Experience',
  description: 'Work experience shared by Chiranjivi Poudel, with role dates and details shown where available.',
  openGraph: {
    title: 'Experience',
    description: 'Work experience shared by Chiranjivi Poudel.'
  },
}

export default async function ExperiencePage() {
  const experiences = await getCachedExperiences()

  return (
    <>
      <NavigationServer />
      <main className="pt-16">
        <ExperienceSection experiences={experiences} />
      </main>
      <Footer />
    </>
  )
}
