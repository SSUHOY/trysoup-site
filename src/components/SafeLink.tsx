export interface SafeLinkProps {
  url: string | null
  label: string
  className?: string
}

function isExternal(url: string): boolean {
  return /^https?:/i.test(url)
}

export function SafeLink({ url, label, className }: SafeLinkProps) {
  const text = label || url || ''
  if (text === '') {
    return null
  }

  const classes = ['safe-link', className ?? ''].filter(Boolean).join(' ')

  if (url === null) {
    return (
      <span className={`${classes} safe-link--plain`} dir="auto">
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
      {text}
    </a>
  )
}
