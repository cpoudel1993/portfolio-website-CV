import Image from "next/image"
import { DEFAULT_HOMEPAGE_CONTENT, type HomepageContent } from "@/lib/homepage-content"

export function AboutSection({
  content = DEFAULT_HOMEPAGE_CONTENT,
}: {
  content?: HomepageContent
}) {
  return (
    <section id="about" className="px-5 py-16 sm:px-8 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-center md:gap-16">
          <div className="mx-auto w-full max-w-sm md:mx-0">
            <div className="relative aspect-[4/5] overflow-hidden border border-border bg-muted">
              <Image
                src={content.aboutImage || "/images/chiranjivi-casual.png"}
                alt="Chiranjivi Poudel outdoors"
                fill
                className="object-cover object-top"
                quality={85}
                priority
                sizes="(max-width: 767px) 320px, 384px"
              />
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-medium tracking-wide text-primary">About</p>
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              A little about my path
            </h1>
            <div className="mt-6 flex max-w-2xl flex-col gap-4 text-base leading-relaxed text-muted-foreground">
              <p>
                I grew up in Nepal and now live in Hamilton, New Zealand. My background is in civil engineering, with practical work in surveying, drafting and site supervision on construction projects.
              </p>
              <p>
                I&apos;ve also worked in New Zealand food production, where safety, quality and teamwork matter every day. That experience has given me a different perspective on practical work and how teams keep things moving.
              </p>
              <p>
                I&apos;m interested in computer engineering and the ways technology can support real work. I build websites as personal projects and keep learning by making things, rather than treating technology as a separate part of my life.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-8 border-t border-border pt-8 sm:grid-cols-3">
          <div>
            <h3 className="text-base font-semibold text-foreground">Civil engineering</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Surveying, drafting and site supervision are part of my professional background.</p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">Technology</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">I build websites and explore computer engineering through ongoing personal projects.</p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">Learning by doing</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">I value practical experience, steady learning and work that solves a real problem.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
