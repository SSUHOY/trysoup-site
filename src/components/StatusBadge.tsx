const KNOWN_STATUS_LABELS: Record<string, string> = {
  released: 'Released',
  beta: 'Beta',
  in_development: 'In development',
  archived: 'Archived',
}

function statusLabel(status: string): string {
  return KNOWN_STATUS_LABELS[status.toLowerCase()] ?? status
}

function statusSlug(status: string): string {
  const slug = status.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return slug === '' ? 'unknown' : slug
}

export interface StatusBadgeProps {
  status: string
}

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
