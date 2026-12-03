import { LinkIcon } from './LinkIcon.tsx'

export interface SafeLinkProps {
  url: string | null
  label: string
  className?: string
  kind?: string
}

function isExternal(url: string): boolean {
  return /^https?:/i.test(url)
}

export function SafeLink({ url, label, className, kind }: SafeLinkProps) {
  const text = label || url || ''
  if (text === '') {
    return null
  }

  const classes = ['safe-link', className ?? ''].filter(Boolean).join(' ')
  const icon = kind ? <LinkIcon kind={kind} /> : null

  if (url === null) {
    return (
      <span className={`${classes} safe-link--plain`} dir="auto">
        {icon}
        {text}
      </span>
    )
  }

  const external = isExternal(url)
  return (
    <a
      className={classes}
      href={url}
      dir="auto"
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {icon}
      {text}
    </a>
  )
}
