import { ExternalLink } from 'lucide-react'
import type { PublicCertification } from '@/lib/public-data'

function safeExternalUrl(value: string | null) {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

export function CertificationsSection({ certifications }: { certifications: PublicCertification[] }) {
  return (
    <section aria-labelledby="credentials-heading" className="px-4 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 max-w-2xl">
          <p className="mb-2 text-sm font-medium text-primary">Learning</p>
          <h1 id="credentials-heading" className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Certifications and education
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Published credentials are listed with their issuing organisation and date when those details are available.
          </p>
        </header>

        {certifications.length === 0 ? (
          <p className="border-y border-border py-6 text-sm leading-relaxed text-muted-foreground">
            No certificate, training or education records have been published here yet.
          </p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {certifications.map((certification) => {
              const pdfUrl = safeExternalUrl(certification.pdf_url)
              const verifyUrl = safeExternalUrl(certification.verify_url)
              return (
                <li key={certification.id} className="grid gap-3 py-6 sm:grid-cols-[minmax(10rem,1fr)_2fr] sm:gap-8">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {certification.date_earned || 'Date not supplied'}
                    {certification.duration ? <span className="block">{certification.duration}</span> : null}
                  </p>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">{certification.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {certification.platform}{certification.type ? ` · ${certification.type}` : ''}
                    </p>
                    {certification.skills?.length ? (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {certification.skills.join(' · ')}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                      {pdfUrl ? (
                        <a className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline" href={pdfUrl} target="_blank" rel="noopener noreferrer">
                          View certificate <ExternalLink aria-hidden="true" size={14} />
                        </a>
                      ) : null}
                      {verifyUrl ? (
                        <a className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" href={verifyUrl} target="_blank" rel="noopener noreferrer">
                          Verify credential <ExternalLink aria-hidden="true" size={14} />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
