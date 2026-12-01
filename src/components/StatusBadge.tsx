/**
 * Friendly labels for the documented status vocabulary. Any other status is
 * shown exactly as provided in the data ("as is").
 */
const KNOWN_STATUS_LABELS: Record<string, string> = {
  released: 'Released',
  beta: 'Beta',
  in_development: 'In development',
  archived: 'Archived',
}

/** Human-friendly label for a status value (unknown values are kept verbatim). */
function statusLabel(status: string): string {
  return KNOWN_STATUS_LABELS[status.toLowerCase()] ?? status
}

/** CSS-safe modifier derived from a status value. */
function statusSlug(status: string): string {
  const slug = status.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return slug === '' ? 'unknown' : slug
}

export interface StatusBadgeProps {
  status: string
}

/** Colored status pill. Renders nothing when the status is empty. */
export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === '') {
    return null
  }
  return (
    <span className={`status-badge status-badge--${statusSlug(status)}`} dir="auto" data-status={status}>
      <span className="status-badge__dot" aria-hidden="true" />
      <span className="status-badge__text">{statusLabel(status)}</span>
    </span>
  )
}
