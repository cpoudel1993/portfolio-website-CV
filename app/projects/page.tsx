import { Metadata } from 'next'
import { NavigationServer } from '@/components/navigation-server'
import { Footer } from '@/components/footer'
import { getCachedProjects } from '@/lib/public-data'
import { ProjectsGrid } from '@/components/projects-grid'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'View projects and portfolio work by Chiranjivi Poudel including engineering and web development projects.',
  openGraph: {
  title: 'Projects',
    description: 'Projects and portfolio work by Chiranjivi Poudel.',
  },
}

export default async function ProjectsPage() {
  const projects = await getCachedProjects()

  return (
    <>
      <NavigationServer />
      <main>
        <section className="px-4 py-20 lg:py-28">
          <div className="mx-auto max-w-6xl">
            <header className="mb-10 max-w-2xl">
              <p className="mb-2 text-sm font-medium text-primary">Selected work</p>
              <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Projects</h1>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                Projects published here, with descriptions and links where available.
              </p>
            </header>
            {projects.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No projects to display yet.</p>
              </div>
            ) : (
              <ProjectsGrid projects={projects} />
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
