import type { ReactNode } from 'react'

export interface LinkIconProps {
  kind: string
  className?: string
}

const ICON_SIZE = 16

const ICONS: Record<string, ReactNode> = {
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.43-2.69 5.41-5.26 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z"
    />
  ),
  site: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.4 3.9 5.6 3.9 9s-1.4 6.6-3.9 9c-2.5-2.4-3.9-5.6-3.9-9S9.5 5.4 12 3Z" />
    </>
  ),
  docs: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </>
  ),
  paper: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 21h14" />
    </>
  ),
  video: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m10.2 8.4 6 3.6-6 3.6Z" fill="currentColor" stroke="none" />
    </>
  ),
  community: (
    <path d="M21 12a8 8 0 0 1-11.5 7.2L4.5 21l1.8-5A8 8 0 1 1 21 12Z" />
  ),
  social: (
    <>
      <circle cx="6" cy="12" r="2.4" />
      <circle cx="18" cy="6" r="2.4" />
      <circle cx="18" cy="18" r="2.4" />
      <path d="m8.2 10.9 7.6-3.7M8.2 13.1l7.6 3.7" />
    </>
  ),
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.7 7 8.3 6 8.3-6" />
    </>
  ),
  link: (
    <>
      <path d="M9.5 14.5 14.5 9.5" />
      <path d="M11 7l1-1a4 4 0 0 1 6 6l-1 1" />
      <path d="M13 17l-1 1a4 4 0 0 1-6-6l1-1" />
    </>
  ),
}

const ALIASES: Record<string, string> = {
  website: 'site',
  web: 'site',
  doc: 'docs',
  documentation: 'docs',
  github_repo: 'github',
  repo: 'github',
  youtube: 'video',
  community: 'community',
  chat: 'community',
  social: 'social',
}

export function LinkIcon({ kind, className }: LinkIconProps) {
  const key = kind.trim().toLowerCase()
  const resolved = ICONS[key] ? key : ALIASES[key] ?? 'link'

  return (
    <svg
      className={['chip__icon', className ?? ''].filter(Boolean).join(' ')}
      viewBox="0 0 24 24"
      width={ICON_SIZE}
      height={ICON_SIZE}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[resolved] ?? ICONS.link}
    </svg>
  )
}
