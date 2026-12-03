import { useEffect, useRef, useState } from 'react'
import type { NormalizedLink, NormalizedProject, NormalizedSiteData } from '../data/schema.ts'
import { homeHref, projectHref } from '../hooks/useHashRoute.ts'
import { SafeImage } from '../components/SafeImage.tsx'
import { SafeLink } from '../components/SafeLink.tsx'
import { SafeText } from '../components/SafeText.tsx'
import { StatusBadge } from '../components/StatusBadge.tsx'

export interface ProjectPageProps {
  data: NormalizedSiteData
  id: string
}

function ProjectLinks({ links }: { links: NormalizedLink[] }) {
  if (links.length === 0) {
    return null
  }
  return (
    <ul className="link-list">
      {links.map((link, index) => (
        <li className="link-list__item" key={`${link.url ?? link.label}-${index}`}>
          <SafeLink className="chip chip--link" url={link.url} label={link.label} kind={link.kind} />
        </li>
      ))}
    </ul>
  )
}

function ProjectPageHeader({ project }: { project: NormalizedProject }) {
  const [imageFailed, setImageFailed] = useState(false)
  const showMedia = Boolean(project.image) && !imageFailed

  return (
    <header className={showMedia ? 'project__header' : 'project__header project__header--no-media'}>
      {showMedia ? (
        <div className="project__media">
          <SafeImage src={project.image} alt={project.name} className="project__image" onLoadError={() => setImageFailed(true)} />
        </div>
      ) : null}
      <div className="project__heading">
        <SafeText as="h1" className="project__title" text={project.name || project.id} />
        <div className="project__meta">
          <StatusBadge status={project.status} />
          <SafeText as="span" className="project__status-note" text={project.statusNote} />
          {project.featured ? <span className="chip chip--featured">Featured</span> : null}
          {project.updated ? (
            <span className="project__updated">
              Updated <SafeText as="span" className="project__updated-value" text={project.updated} />
            </span>
          ) : null}
        </div>
        <SafeText as="p" className="project__tagline" text={project.tagline} />
      </div>
    </header>
  )
}

export function ProjectPage({ data, id }: ProjectPageProps) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const project = data.projects.find((item) => item.id === id)

  if (!project) {
    return (
      <section className="project project--missing">
        <h1 className="project__title">Project not found</h1>
        <p className="state-message">No project with this id exists in the current data set.</p>
        <p>
          <a className="button" href={homeHref}>
            Back to all projects
          </a>
        </p>
      </section>
    )
  }

  const copyInstall = async () => {
    if (!project.install) return

    const writeFallback = (text: string) => {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(project.install)
      } else {
        writeFallback(project.install)
      }
      setCopied(true)
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1600)
    } catch {
      try {
        writeFallback(project.install)
        setCopied(true)
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current)
        }
        timerRef.current = window.setTimeout(() => setCopied(false), 1600)
      } catch {
        setCopied(false)
      }
    }
  }

  const parent = project.parentId
    ? data.projects.find((item) => item.id === project.parentId) ?? null
    : null
  const children = project.childrenIds
    .map((childId) => data.projects.find((item) => item.id === childId))
    .filter((item): item is NormalizedProject => item !== undefined)

  const hasDetails =
    Boolean(project.category) || Boolean(project.license) || project.tags.length > 0
  return (
    <article className="project">
      <p className="project__back">
        <a className="back-link" href={homeHref}>
          <span aria-hidden="true">&larr;</span> All projects
        </a>
      </p>

      <ProjectPageHeader project={project} />

      {project.summary ? (
        <SafeText as="p" className="project__summary" text={project.summary} />
      ) : null}

      {project.description.length > 0 ? (
        <section className="project__section">
          <h2 className="project__section-title">Description</h2>
          <div className="prose">
            {project.description.map((paragraph, index) => (
              <SafeText as="p" multiline className="prose__paragraph" key={index} text={paragraph} />
            ))}
          </div>
        </section>
      ) : null}

      {project.audience ? (
        <section className="project__section">
          <h2 className="project__section-title">Audience</h2>
          <SafeText as="p" multiline className="prose__paragraph" text={project.audience} />
        </section>
      ) : null}

      {project.highlights.length > 0 ? (
        <section className="project__section">
          <h2 className="project__section-title">Highlights</h2>
          <ul className="highlight-grid">
            {project.highlights.map((highlight, index) => (
              <li className="highlight" key={index}>
                <SafeText as="span" className="highlight__value" text={highlight.value} />
                <SafeText as="span" className="highlight__label" text={highlight.label} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {project.features.length > 0 ? (
        <section className="project__section">
          <h2 className="project__section-title">Features</h2>
          <ul className="feature-list">
            {project.features.map((feature, index) => (
              <li className="feature" key={index}>
                <SafeText as="h3" className="feature__title" text={feature.title} />
                <SafeText as="p" multiline className="feature__text" text={feature.text} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {hasDetails ? (
        <section className="project__section">
          <h2 className="project__section-title">Details</h2>
          <dl className="detail-list">
            {project.category ? (
              <>
                <dt className="detail-list__key">Category</dt>
                <SafeText as="dd" className="detail-list__value" text={project.category} />
              </>
            ) : null}
            {project.license ? (
              <>
                <dt className="detail-list__key">License</dt>
                <SafeText as="dd" className="detail-list__value" text={project.license} />
              </>
            ) : null}
            {project.tags.length > 0 ? (
              <>
                <dt className="detail-list__key">Tags</dt>
                <dd className="detail-list__value">
                  <ul className="tag-list">
                    {project.tags.map((tagValue) => (
                      <li className="tag" key={tagValue} dir="auto">
                        {tagValue}
                      </li>
                    ))}
                  </ul>
                </dd>
              </>
            ) : null}
          </dl>
        </section>
      ) : null}

      {project.install ? (
        <section className="project__section">
          <h2 className="project__section-title">Install</h2>
          <div className="install">
            <code className="install__code" dir="auto">
              {project.install}
            </code>
            <button type="button" className="button" onClick={copyInstall}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </section>
      ) : null}

      {project.links.length > 0 ? (
        <section className="project__section">
          <h2 className="project__section-title">Links</h2>
          <ProjectLinks links={project.links} />
        </section>
      ) : null}

      {parent || children.length > 0 ? (
        <section className="project__section">
          <h2 className="project__section-title">Related projects</h2>
          <div className="relations">
            {parent ? (
              <div className="relation">
                <span className="relation__label">Part of</span>
                <a className="chip chip--link" href={projectHref(parent.id)} dir="auto">
                  {parent.name || parent.id}
                </a>
              </div>
            ) : null}
            {children.length > 0 ? (
              <div className="relation">
                <span className="relation__label">Includes</span>
                <ul className="link-list">
                  {children.map((child) => (
                    <li className="link-list__item" key={child.id}>
                      <a className="chip chip--link" href={projectHref(child.id)} dir="auto">
                        {child.name || child.id}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </article>
  )
}
