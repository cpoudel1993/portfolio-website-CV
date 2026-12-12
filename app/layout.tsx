import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { getCachedPublicProfile } from '@/lib/public-data'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
})

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCachedPublicProfile()
  const displayName = profile?.display_name || 'Chiranjivi Poudel'
  const fullName = profile?.full_name || 'Chiranjivi Poudel'
  const faviconUrl = profile?.favicon_url || '/favicon.jpg'

  return {
    title: {
      default: `${displayName} | Civil Engineering & Technology`,
      template: `%s | ${displayName}`,
    },
    description: `Personal website of ${fullName}, covering civil engineering experience, construction, digital technology, and personal projects.`,
    keywords: [
      fullName,
      'Civil engineering',
      'Surveying',
      'Construction',
      'Digital technology',
      'Web development',
      'Hamilton, New Zealand',
    ],
    authors: [{ name: fullName, url: 'https://www.chiranjivipoudel.com.np' }],
    creator: fullName,
    publisher: fullName,
    metadataBase: new URL('https://www.chiranjivipoudel.com.np'),
    openGraph: {
      type: 'website',
      locale: 'en_NZ',
      url: 'https://www.chiranjivipoudel.com.np',
      siteName: `${fullName} Portfolio`,
      title: `${fullName} | Civil Engineering & Technology`,
      description: `Civil engineering experience, construction, digital technology, and personal projects by ${fullName}.`,
    images: [
      {
        url: '/images/my-profile.jpg',
        width: 800,
        height: 800,
        alt: `${fullName} - Professional Portrait`,
      },
    ],
  },
    twitter: {
      card: 'summary_large_image',
      title: `${fullName} | Civil Engineering & Technology`,
      description: `Civil engineering, construction, digital technology, and personal projects by ${fullName}.`,
      images: ['/images/my-profile.jpg'],
    },
    alternates: {
      canonical: 'https://www.chiranjivipoudel.com.np',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    icons: {
      icon: faviconUrl,
      apple: faviconUrl,
    },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f8f8' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1a2e' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Chiranjivi Poudel',
  givenName: 'Chiranjivi',
  familyName: 'Poudel',
  jobTitle: 'Process Worker',
  description:
    'Chiranjivi Poudel is from Nepal and is based in Hamilton, New Zealand. His background includes civil engineering, surveying, drafting and site supervision, alongside a personal interest in digital technology.',
  image: 'https://www.chiranjivipoudel.com.np/images/my-profile.jpg',
  worksFor: {
    '@type': 'Organization',
    name: 'Silver Fern Farms Ltd.',
  },
  nationality: {
    '@type': 'Country',
    name: 'Nepal',
  },
  birthPlace: {
    '@type': 'Place',
    name: 'Nepal',
  },
  email: 'c.poudel1993@gmail.com',
  telephone: '+64220153300',
  url: 'https://www.chiranjivipoudel.com.np',
  sameAs: [
    'https://www.linkedin.com/in/cpoudel1993/',
    'https://github.com/cpoudel1993',
    'https://www.youtube.com/channel/UC7CJV2aO5MSQIPz8LHnobpg',
  ],
  alumniOf: {
    '@type': 'EducationalOrganization',
    name: 'Sushma Koirala Memorial Engineering College',
  },
  knowsAbout: [
    'Civil Engineering',
    'Surveying',
    'Site Supervision',
    'Food Processing',
    'AutoCAD',
    'SketchUp',
    'Revit',
    'Full-Stack Web Development',
    'Digital Marketing',
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
