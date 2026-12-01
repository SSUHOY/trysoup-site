export type SafeTextTag =
  | 'span'
  | 'p'
  | 'div'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'li'
  | 'dt'
  | 'dd'
  | 'strong'
  | 'em'
  | 'small'
  | 'figcaption'

export interface SafeTextProps {
  /** Plain text from the data set. Rendered verbatim as text, never as HTML. */
  text?: string | null
  as?: SafeTextTag
  className?: string
  /** Preserve single line breaks inside the text (for multi-line paragraphs). */
  multiline?: boolean
}

function buildClassName(tag: SafeTextTag, multiline: boolean, extra?: string): string {
  return ['safe-text', `safe-text--${tag}`, multiline ? 'safe-text--multiline' : '', extra ?? '']
    .filter(Boolean)
    .join(' ')
}

/**
 * Renders a data-provided string as plain text with `dir="auto"` (correct for
 * LTR/RTL and mixed scripts) and long-word wrapping. Returns nothing for empty
 * values, so no empty elements or boxes end up in the DOM.
 */
export function SafeText({ text, as = 'span', className, multiline = false }: SafeTextProps) {
  if (text === undefined || text === null || text === '') {
    return null
  }
  const cls = buildClassName(as, multiline, className)

  switch (as) {
    case 'p':
      return <p dir="auto" className={cls}>{text}</p>
    case 'div':
      return <div dir="auto" className={cls}>{text}</div>
    case 'h1':
      return <h1 dir="auto" className={cls}>{text}</h1>
    case 'h2':
      return <h2 dir="auto" className={cls}>{text}</h2>
    case 'h3':
      return <h3 dir="auto" className={cls}>{text}</h3>
    case 'h4':
      return <h4 dir="auto" className={cls}>{text}</h4>
    case 'li':
      return <li dir="auto" className={cls}>{text}</li>
    case 'dt':
      return <dt dir="auto" className={cls}>{text}</dt>
    case 'dd':
      return <dd dir="auto" className={cls}>{text}</dd>
    case 'strong':
      return <strong dir="auto" className={cls}>{text}</strong>
    case 'em':
      return <em dir="auto" className={cls}>{text}</em>
    case 'small':
      return <small dir="auto" className={cls}>{text}</small>
    case 'figcaption':
      return <figcaption dir="auto" className={cls}>{text}</figcaption>
    case 'span':
    default:
      return <span dir="auto" className={cls}>{text}</span>
  }
}
