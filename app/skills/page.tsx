import type { Metadata } from 'next'
import { NavigationServer } from '@/components/navigation-server'
import { SkillsSection } from '@/components/skills-section'
import { Footer } from '@/components/footer'
import { getCachedSkillsData } from '@/lib/public-data'

export const metadata: Metadata = {
  title: 'Skills',
  description: 'Skills and tools recorded by Chiranjivi Poudel across civil engineering, construction and digital technology.',
  openGraph: {
  title: 'Skills',
    description: 'Skills and tools recorded by Chiranjivi Poudel across civil engineering, construction and digital technology.',
  },
}

export default async function SkillsPage() {
  const { skills, categories } = await getCachedSkillsData()

  return (
    <>
      <NavigationServer />
      <main className="pt-16">
        <SkillsSection skills={skills} categories={categories} />
      </main>
      <Footer />
    </>
  )
}
