import { useMemo, useState } from 'react'
import type { NormalizedProject, NormalizedSiteData } from '../data/schema.ts'
import { FiltersBar } from '../components/FiltersBar.tsx'
import { ProjectCard } from '../components/ProjectCard.tsx'
import { SafeLink } from '../components/SafeLink.tsx'
import { SafeText } from '../components/SafeText.tsx'

export interface HomePageProps {
  data: NormalizedSiteData
}

function uniqueSorted(values: string[]): string[] {
  const seen = new Set<string>()
  for (const value of values) {
    if (value !== '') {
      seen.add(value)
    }
  }
  return [...seen].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
}

function matchesQuery(project: NormalizedProject, query: string): boolean {
  if (query === '') {
    return true
  }
  const haystack = [
    project.name,
    project.tagline,
    project.summary,
    project.description.join(' '),
    project.audience,
    project.status,
    project.statusNote,
    project.category,
    project.license,
    project.install,
    project.tags.join(' '),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(query)
}

export function HomePage({ data }: HomePageProps) {
  const { company, projects } = data

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [category, setCategory] = useState('')
  const [tag, setTag] = useState('')

  const statuses = useMemo(() => uniqueSorted(projects.map((project) => project.status)), [projects])
  const categories = useMemo(
    () => uniqueSorted(projects.map((project) => project.category)),
    [projects],
  )
  const tags = useMemo(
    () => uniqueSorted(projects.flatMap((project) => project.tags)),
    [projects],
  )

  const normalizedQuery = query.trim().toLowerCase()
  const filtered = projects.filter((project) => {
    if (status !== '' && project.status !== status) {
      return false
    }
    if (category !== '' && project.category !== category) {
      return false
    }
    if (tag !== '' && !project.tags.includes(tag)) {
      return false
    }
    return matchesQuery(project, normalizedQuery)
  })

  const clearFilters = () => {
    setQuery('')
    setStatus('')
    setCategory('')
    setTag('')
  }

  const emailHref = company.email ? `mailto:${company.email}` : null

  return (
    <div className="home">
      <section className="hero">
        <SafeText as="h1" className="hero__title" text={company.name} />
        <SafeText as="p" className="hero__tagline" text={company.tagline} />
        {company.about.length > 0 ? (
          <div className="prose hero__about">
            {company.about.map((paragraph, index) => (
              <SafeText
                as="p"
                multiline
                className="prose__paragraph"
                key={index}
                text={paragraph}
              />
            ))}
          </div>
        ) : null}

        {emailHref || company.links.length > 0 ? (
          <ul className="link-list hero__links">
            {emailHref ? (
              <li className="link-list__item">
                <SafeLink className="chip chip--link" url={emailHref} label={company.email ?? ''} kind="email" />
              </li>
            ) : null}
            {company.links.map((link, index) => (
              <li className="link-list__item" key={`${link.url ?? link.label}-${index}`}>
                <SafeLink className="chip chip--link" url={link.url} label={link.label} kind={link.kind} />
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="projects" aria-labelledby="projects-heading">
        <div className="section-head">
          <h2 className="section-head__title" id="projects-heading">
            All projects
          </h2>
          <p className="section-head__count">
            {filtered.length === projects.length
              ? `${projects.length} ${projects.length === 1 ? 'project' : 'projects'}`
              : `Showing ${filtered.length} of ${projects.length}`}
          </p>
        </div>

        {projects.length > 0 ? (
          <FiltersBar
            query={query}
            status={status}
            category={category}
            tag={tag}
            statuses={statuses}
            categories={categories}
            tags={tags}
            onQueryChange={setQuery}
            onStatusChange={setStatus}
            onCategoryChange={setCategory}
            onTagChange={setTag}
            onClear={clearFilters}
          />
        ) : null}

        {projects.length === 0 ? (
          <p className="state-message">No projects available.</p>
        ) : filtered.length === 0 ? (
          <p className="state-message">No projects match the current filters.</p>
        ) : (
          <ul className="project-grid">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
