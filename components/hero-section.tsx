import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DEFAULT_HOMEPAGE_CONTENT, type HomepageContent } from "@/lib/homepage-content"
import type { PublicProfile } from "@/app/actions/profile-public"

export function HeroSection({
  content = DEFAULT_HOMEPAGE_CONTENT,
  profile,
}: {
  content?: HomepageContent
  profile?: PublicProfile | null
}) {
  const fullName = profile?.full_name || `${content.heroNameFirst} ${content.heroNameLast}`

  return (
    <section id="home" className="flex min-h-[calc(100svh-4rem)] items-center px-5 pb-14 pt-28 sm:px-8 lg:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-10 md:flex-row md:items-center md:justify-between md:gap-16">
        <div className="max-w-2xl">
          <p className="mb-5 text-sm font-medium tracking-wide text-primary">
            <span className="block sm:inline">Hamilton, New Zealand</span>
            <span className="hidden px-1 sm:inline" aria-hidden="true">·</span>
            <span className="block sm:inline">Originally from Nepal</span>
          </p>
          <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {fullName}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Civil engineering and site experience, with a lasting interest in computer engineering and technology.
          </p>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
            I&apos;m a civil sub-engineer from Nepal, now based in Hamilton. My work has included surveying, drafting and site supervision. Outside work, I build websites and keep learning about practical uses of digital tools.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild>
              <Link href="/about">
                About my background <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/contact">Get in touch</Link>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[19rem] shrink-0 md:mx-0 md:max-w-[21rem]">
          <div className="relative aspect-[4/5] overflow-hidden border border-border bg-muted">
            <Image
              src={content.heroProfileImage || "/images/chiranjivi-formal.png"}
              alt={`${fullName}, portrait`}
              fill
              className="object-cover object-top"
              priority
              quality={85}
              sizes="(max-width: 767px) 304px, 336px"
            />
          </div>
          <p className="mt-3 text-xs tracking-wide text-muted-foreground">Civil engineering · Site work · Digital technology</p>
        </div>
      </div>
    </section>
  )
}
