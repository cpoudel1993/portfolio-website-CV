import type { PublicExperience } from '@/lib/public-data'

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-NZ', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date)
}

export function ExperienceSection({ experiences }: { experiences: PublicExperience[] }) {
  return (
    <section aria-labelledby="experience-heading" className="bg-muted/30 px-4 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 max-w-2xl">
          <p className="mb-2 text-sm font-medium text-primary">Experience</p>
          <h1 id="experience-heading" className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Work and practical experience
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Roles are listed with the dates and details supplied for each position.
          </p>
        </header>

        {experiences.length === 0 ? (
          <p className="border-y border-border py-6 text-sm leading-relaxed text-muted-foreground">
            No dated roles have been published yet. I’m leaving this section empty rather than guessing at employers or dates.
          </p>
        ) : (
          <ol className="divide-y divide-border border-y border-border">
            {experiences.map((experience) => (
              <li key={experience.id} className="grid gap-3 py-6 sm:grid-cols-[minmax(10rem,1fr)_2fr] sm:gap-8">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {formatDate(experience.start_date)}
                  {' — '}
                  {experience.is_current ? 'Present' : experience.end_date ? formatDate(experience.end_date) : 'End date not supplied'}
                  {experience.location ? <span className="block">{experience.location}</span> : null}
                </p>
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h2 className="text-base font-semibold text-foreground">{experience.position}</h2>
                    <span className="text-sm text-primary">{experience.company}</span>
                  </div>
                  {experience.description ? (
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{experience.description}</p>
                  ) : null}
                  {experience.responsibilities?.length ? (
                    <ul className="mt-3 flex flex-col gap-2">
                      {experience.responsibilities.map((responsibility, index) => (
                        <li key={`${experience.id}-${index}`} className="text-sm leading-relaxed text-muted-foreground">
                          {responsibility}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
