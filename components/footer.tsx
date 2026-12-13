import Link from "next/link"
import { getCachedPublicProfile, getCachedSiteSettings } from "@/lib/public-data"
import { parseSocialLinks, getSocialIcon } from "@/lib/site-content"

export async function Footer() {
  const currentYear = new Date().getFullYear()
  const [settings, profile] = await Promise.all([
    getCachedSiteSettings(),
    getCachedPublicProfile(),
  ])
  const socialLinks = parseSocialLinks(settings.site_social_links).filter((link) => link.href.trim() !== "")
  const initials = profile?.initials || "CP"
  const displayName = profile?.display_name || "Chiranjivi Poudel"

  return (
    <footer className="border-t border-border px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 sm:flex-row">
        <Link href="/" className="text-base font-semibold tracking-tight text-foreground" aria-label={`${displayName}, home`}>
          {initials.slice(0, 2)}<span className="text-primary">.</span>
        </Link>

        <p className="text-center text-sm text-muted-foreground">
          © {currentYear} {displayName}
        </p>

        <nav aria-label="Social links" className="flex items-center gap-2">
          {socialLinks.map((link) => {
            const Icon = getSocialIcon(link.icon)
            const isExternal = link.href.startsWith("http")
            return (
              <a
                key={link.label}
                href={link.href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                aria-label={link.label}
                className="flex size-10 items-center justify-center text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon aria-hidden="true" className="size-5" />
              </a>
            )
          })}
        </nav>
      </div>
    </footer>
  )
}
