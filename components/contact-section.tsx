'use client'

import { useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle, LoaderCircle, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { submitContactMessage } from '@/app/actions/contact'
import { DEFAULT_SOCIAL_LINKS, getSocialIcon, type SocialLink } from '@/lib/site-content'

type SubmitStatus = { type: 'success' | 'error'; message: string } | null

export function ContactSection({ socialLinks = DEFAULT_SOCIAL_LINKS }: { socialLinks?: SocialLink[] }) {
  const [formData, setFormData] = useState({ full_name: '', email: '', subject: '', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus(null)

    try {
      const result = await submitContactMessage(formData)
      if (result.success) {
        setSubmitStatus({ type: 'success', message: 'Thanks — your message has been sent.' })
        setFormData({ full_name: '', email: '', subject: '', message: '' })
      } else {
        setSubmitStatus({ type: 'error', message: result.error || 'The message could not be sent. Please try again.' })
      }
    } catch {
      setSubmitStatus({ type: 'error', message: 'The message could not be sent. Please try again later.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-heading" className="px-4 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 max-w-2xl">
          <p className="mb-2 text-sm font-medium text-primary">Contact</p>
          <h1 id="contact-heading" className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Get in touch
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            For work, project or general enquiries, use the form or reach me through one of these profiles.
          </p>
        </header>

        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h2 className="mb-4 text-base font-semibold text-foreground">Elsewhere</h2>
            <ul className="flex flex-col divide-y divide-border border-y border-border">
              {socialLinks.map((link) => {
                const Icon = getSocialIcon(link.icon)
                const isExternal = link.href.startsWith('http')
                return (
                  <li key={link.label} className="flex items-center gap-3 py-4">
                    <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{link.label}</p>
                      {link.href ? (
                        <a
                          href={link.href}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          className="break-all text-sm font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
                        >
                          {link.value}
                        </a>
                      ) : (
                        <p className="break-all text-sm font-medium text-foreground">{link.value}</p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5 border-t border-border pt-5" aria-busy={isSubmitting}>
            <div aria-live="polite" aria-atomic="true">
              {submitStatus ? (
                <p
                  role={submitStatus.type === 'error' ? 'alert' : 'status'}
                  className="flex items-start gap-2 text-sm leading-relaxed text-foreground"
                >
                  {submitStatus.type === 'success' ? (
                    <CheckCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                  ) : (
                    <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
                  )}
                  {submitStatus.message}
                </p>
              ) : null}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="full_name">Name</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  autoComplete="name"
                  maxLength={120}
                  required
                  value={formData.full_name}
                  onChange={(event) => setFormData({ ...formData, full_name: event.target.value })}
                  disabled={isSubmitting}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  value={formData.email}
                  onChange={(event) => setFormData({ ...formData, email: event.target.value })}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="subject">Subject <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Input
                id="subject"
                name="subject"
                maxLength={160}
                value={formData.subject}
                onChange={(event) => setFormData({ ...formData, subject: event.target.value })}
                disabled={isSubmitting}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                name="message"
                maxLength={5000}
                required
                rows={6}
                value={formData.message}
                onChange={(event) => setFormData({ ...formData, message: event.target.value })}
                disabled={isSubmitting}
                className="resize-y"
              />
              <p className="text-xs text-muted-foreground">Up to 5,000 characters.</p>
            </div>

            <Button type="submit" className="w-fit" disabled={isSubmitting}>
              {isSubmitting ? (
                <><LoaderCircle aria-hidden="true" className="animate-spin" data-icon="inline-start" /> Sending</>
              ) : (
                <><Send aria-hidden="true" data-icon="inline-start" /> Send message</>
              )}
            </Button>
          </form>
        </div>
      </div>
    </section>
  )
}
