import { memo, useState } from 'react'
import type { NormalizedProject } from '../data/schema.ts'
import { projectHref } from '../hooks/useHashRoute.ts'
import { SafeImage } from './SafeImage.tsx'
import { SafeText } from './SafeText.tsx'
import { StatusBadge } from './StatusBadge.tsx'

export interface ProjectCardProps {
  project: NormalizedProject
}

const AUDIENCE_MAX_LENGTH = 90

function truncateWords(text: string, maxLength: number): string {
  const collapsed = text.replace(/\s+/g, ' ').trim()
  if (collapsed.length <= maxLength) {
    return collapsed
  }
  const slice = collapsed.slice(0, maxLength)
  const lastSpace = slice.lastIndexOf(' ')
  const cut = lastSpace > 0 ? slice.slice(0, lastSpace) : slice
  return cut.replace(/[\s.,;:!?–—-]+$/u, '')
}

export const ProjectCard = memo(({ project }: ProjectCardProps) => {
  const { id, name, tagline, summary, audience, status, category, tags, image, featured } = project

  const [imageFailed, setImageFailed] = useState(false)
  const showImage = Boolean(image) && !imageFailed
  const audienceText = audience ? truncateWords(audience, AUDIENCE_MAX_LENGTH) : ''

  return (
    <li className="project-card">
      <a className="project-card__link" href={projectHref(id)}>
        <div className="project-card__head">
          {showImage ? (
            <div className="project-card__thumb" aria-hidden="true">
              <SafeImage
                src={image}
                alt=""
                className="project-card__image"
                onLoadError={() => setImageFailed(true)}
              />
            </div>
          ) : null}
          <div className="project-card__heading">
            <h3 className="project-card__title" dir="auto">
              {name || id}
            </h3>
            <StatusBadge status={status} />
          </div>
        </div>

        {audienceText ? (
          <p className="project-card__audience">
            <span className="project-card__audience-label">For:</span>{' '}
            <SafeText as="span" text={audienceText} />
          </p>
        ) : null}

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

        <span className="project-card__cta">
          View project
          <span className="project-card__cta-arrow" aria-hidden="true">
            →
          </span>
        </span>
      </a>
    </li>
  )
});
