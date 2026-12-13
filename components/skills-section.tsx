import type { PublicSkill, PublicSkillCategory } from '@/lib/public-data'

type SkillGroup = {
  name: string
  skills: PublicSkill[]
}

export function SkillsSection({
  skills,
  categories,
}: {
  skills: PublicSkill[]
  categories: PublicSkillCategory[]
}) {
  const groups = new Map<string, PublicSkill[]>()

  for (const category of categories) groups.set(category.name, [])
  for (const skill of skills) {
    const name = skill.category || 'Other'
    groups.set(name, [...(groups.get(name) ?? []), skill])
  }

  const orderedGroups: SkillGroup[] = [...groups.entries()]
    .filter(([, items]) => items.length > 0)
    .map(([name, items]) => ({ name, skills: items }))

  return (
    <section aria-labelledby="skills-heading" className="px-4 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 max-w-2xl">
          <p className="mb-2 text-sm font-medium text-primary">Skills</p>
          <h1 id="skills-heading" className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Tools and areas of work
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            A straightforward list of the skills and tools recorded on this site. No percentage ratings.
          </p>
        </header>

        {orderedGroups.length === 0 ? (
          <p className="border-t border-border py-6 text-sm leading-relaxed text-muted-foreground">
            No skills have been published here yet. This section will show them once verified details are added.
          </p>
        ) : (
          <div className="divide-y divide-border border-y border-border">
            {orderedGroups.map((group) => (
              <section key={group.name} className="grid gap-4 py-6 sm:grid-cols-[minmax(10rem,1fr)_2fr] sm:gap-8">
                <h2 className="text-base font-medium text-foreground">{group.name}</h2>
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                  {group.skills.map((skill) => (
                    <li key={skill.id} className="text-sm leading-6 text-muted-foreground">
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
