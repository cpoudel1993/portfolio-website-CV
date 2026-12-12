import type { Metadata } from 'next'
import { NavigationServer } from '@/components/navigation-server'
import { CertificationsSection } from '@/components/certifications-section'
import { Footer } from '@/components/footer'
import { getCachedCertifications } from '@/lib/public-data'

export const metadata: Metadata = {
  title: 'Certifications & Training',
  description: 'Published certifications and training records, with issuing organisations and dates where available.',
  openGraph: {
  title: 'Certifications & Training',
    description: 'Published certifications and training records, with issuing organisations and dates where available.',
  },
}

export default async function CertificationsPage() {
  const certifications = await getCachedCertifications()

  return (
    <>
      <NavigationServer />
      <main className="pt-16">
        <CertificationsSection certifications={certifications} />
      </main>
      <Footer />
    </>
  )
}
