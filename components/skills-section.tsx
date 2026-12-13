'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ShieldCheck, HardHat, Pencil, Users, Monitor, Wrench } from 'lucide-react'

interface Skill {
  id: string
  name: string
  category: string
  proficiency: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'
  status: 'draft' | 'published' | 'archived'
  created_at: string
  updated_at: string
}

interface SkillCategory {
  name: string
  icon: React.ComponentType<{ className?: string }>
  iconUrl?: string | null
  skills: Skill[]
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'Production & Food Safety': ShieldCheck,
  'Construction & Surveying': HardHat,
  'Drafting & Design': Pencil,
  'Software & Digital': Monitor,
  'Teamwork & Reliability': Users,
  'Technical & Hardware': Wrench,
}

const proficiencyLevels: Record<string, number> = {
  'Beginner': 40,
  'Intermediate': 65,
  'Advanced': 85,
  'Expert': 95,
}

export function SkillsSection() {
  const [skillsByCategory, setSkillsByCategory] = useState<SkillCategory[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    let mounted = true

    const fetchSkills = async () => {
      const [{ data, error }, { data: cats }] = await Promise.all([
        supabase
          .from('skills')
          .select('*')
          .eq('status', 'published')
          .order('name', { ascending: true }),
        supabase
          .from('skill_categories')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('name', { ascending: true }),
      ])

      if (!mounted) return
      if (error) {
        console.error('[v0] skills fetch error:', error.message)
        setLoading(false)
        return
      }

      const skillsData = data || []
      let grouped: SkillCategory[]

      if (cats && cats.length > 0) {
        // Use managed categories (ordered) and attach their uploaded logos
        grouped = cats
          .map((cat) => ({
            name: cat.name,
            icon: iconMap[cat.name] || Monitor,
            iconUrl: cat.icon_url as string | null,
            skills: skillsData.filter((s) => s.category === cat.name),
          }))
          .filter((g) => g.skills.length > 0)
      } else {
        // Fallback: derive categories from skills
        grouped = skillsData.reduce((acc: SkillCategory[], skill) => {
          const existing = acc.find((g) => g.name === skill.category)
          if (existing) {
            existing.skills.push(skill)
          } else {
            acc.push({
              name: skill.category || 'Other',
              icon: iconMap[skill.category] || Monitor,
              skills: [skill],
            })
          }
          return acc
        }, [] as SkillCategory[])
      }

      setSkillsByCategory(grouped)
      setLoading(false)
    }

    fetchSkills()

    // Real-time subscription for live updates
    const channel = supabase
      .channel('skills_public')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'skills' },
        () => {
          fetchSkills()
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'skill_categories' },
        () => {
          fetchSkills()
        }
      )
      .subscribe()

    return () => {
      mounted = false
      supabase.removeChannel(channel)
    }
  }, [])

  if (loading) {
    return (
      <section id="skills" className="px-4 py-20 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Expertise</p>
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl text-balance">Skills & Competencies</h2>
            <div className="mx-auto h-1 w-12 rounded-full bg-primary" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="skills" className="relative isolate overflow-hidden px-4 py-20 lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/8 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
            Expertise
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl text-balance">
            Skills &amp; Competencies
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            A practical mix of capabilities, experience, and tools built through hands-on work.
          </p>
          <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
        </div>

        {skillsByCategory.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center text-sm text-muted-foreground">
            Skills will appear here soon.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {skillsByCategory.map((category, categoryIndex) => {
              const Icon = category.icon
              return (
                <article
                  key={category.name}
                  className="skills-card group relative overflow-hidden rounded-2xl border border-border/80 bg-card/80 p-5 shadow-sm backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl hover:shadow-primary/5 sm:p-6"
                  style={{ animationDelay: `${categoryIndex * 90}ms` }}
                >
                  <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 size-32 rounded-full bg-primary/5 blur-2xl transition duration-500 group-hover:bg-primary/15" />
                  <div className="relative mb-6 flex items-center gap-3.5">
                    <div className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-primary/15 bg-gradient-to-br from-primary/15 to-primary/5 text-primary shadow-inner transition duration-300 group-hover:scale-105 group-hover:border-primary/35">
                      {category.iconUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={category.iconUrl} alt="" className="size-full object-cover" />
                      ) : (
                        <Icon aria-hidden="true" className="size-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold leading-5 text-foreground sm:text-base">{category.name}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">{category.skills.length} {category.skills.length === 1 ? 'skill' : 'skills'}</p>
                    </div>
                    <span aria-hidden="true" className="text-xs font-medium tabular-nums text-muted-foreground/70">{String(categoryIndex + 1).padStart(2, '0')}</span>
                  </div>

                  <div className="relative flex flex-col gap-4">
                    {category.skills.map((skill, skillIndex) => {
                      const level = proficiencyLevels[skill.proficiency] || 70
                      return (
                        <div key={skill.id} className="min-w-0">
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="truncate text-sm text-foreground/90">{skill.name}</span>
                            <span className="shrink-0 rounded-full border border-border/70 bg-background/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                              {skill.proficiency}
                            </span>
                          </div>
                          <div
                            className="h-1.5 overflow-hidden rounded-full bg-muted/80"
                            role="progressbar"
                            aria-label={`${skill.name} proficiency`}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={level}
                          >
                            <div
                              className="skills-meter h-full rounded-full bg-gradient-to-r from-primary/70 to-primary"
                              style={{ width: `${level}%`, animationDelay: `${categoryIndex * 90 + skillIndex * 70}ms` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
