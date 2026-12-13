import { Metadata } from 'next'
import { NavigationServer } from '@/components/navigation-server'
import { ContactSection } from '@/components/contact-section'
import { Footer } from '@/components/footer'
import { getCachedSiteSettings } from '@/lib/public-data'
import { parseSocialLinks } from '@/lib/site-content'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Chiranjivi Poudel for professional opportunities and inquiries.',
  openGraph: {
  title: 'Contact',
    description: 'Get in touch with Chiranjivi Poudel for professional opportunities and inquiries.',
  },
}

export default async function ContactPage() {
  const settings = await getCachedSiteSettings()
  const socialLinks = parseSocialLinks(settings.site_social_links)

  return (
    <>
      <NavigationServer />
      <main className="pt-16">
        <ContactSection socialLinks={socialLinks} />
      </main>
      <Footer />
    </>
  )
}
