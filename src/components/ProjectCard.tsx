import { useState } from 'react'
import type { NormalizedProject } from '../data/schema.ts'
import { projectHref } from '../hooks/useHashRoute.ts'
import { SafeImage } from './SafeImage.tsx'
import { SafeText } from './SafeText.tsx'
import { StatusBadge } from './StatusBadge.tsx'

export interface ProjectCardProps {
  project: NormalizedProject
}

export function ProjectCard({ project }: ProjectCardProps) {
  const { id, name, tagline, summary, status, category, tags, image, featured } = project

  const [imageFailed, setImageFailed] = useState(false)
  const showMedia = Boolean(image) && !imageFailed

  return (
    <li className="project-card">
      {showMedia ? (
        <div className="project-card__media">
          <SafeImage src={image} alt={name} className="project-card__image" onLoadError={() => setImageFailed(true)} />
        </div>
      ) : null}

      <div className="project-card__body">
        <div className="project-card__head">
          <h3 className="project-card__title">
            <a className="project-card__link" href={projectHref(id)} dir="auto">
              {name || id}
            </a>
          </h3>
          <StatusBadge status={status} />
        </div>

        {tagline ? (
          <SafeText as="p" className="project-card__tagline" text={tagline} />
        ) : null}

        {summary ? (
          <SafeText as="p" className="project-card__summary" text={summary} />
        ) : null}

        {featured || category || tags.length > 0 ? (
          <div className="project-card__foot">
            {featured ? <span className="chip chip--featured">Featured</span> : null}
            {category ? (
              <SafeText as="span" className="chip project-card__category" text={category} />
            ) : null}
            {tags.length > 0 ? (
              <ul className="tag-list">
                {tags.map((tag) => (
                  <li key={tag} className="tag" dir="auto">
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  )
}
