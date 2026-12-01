/**
 * Low-level sanitizers. Every value coming from `./site.json` passes through
 * one of these before it reaches the UI, so the components never have to deal
 * with `null`, `undefined`, non-strings, hostile protocols or HTML.
 */

/** Characters that must never appear inside a URL we hand to an `<a href>`. */
// eslint-disable-next-line no-control-regex -- rejecting control chars is the point
const CONTROL_OR_SPACE = /[\u0000-\u001f\u007f\s]/

/** Protocols that are safe to make clickable. Everything else is rejected. */
const ALLOWED_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:'])

/** Protocols explicitly treated as dangerous for images. */
const BLOCKED_IMAGE_PROTOCOLS = new Set(['javascript:', 'data:', 'vbscript:', 'blob:', 'file:'])

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Coerce any value to a trimmed string.
 * - strings are trimmed and line endings normalized;
 * - finite numbers become their string form;
 * - everything else (`null`, `undefined`, booleans, objects, arrays) -> `""`.
 */
export function cleanString(value: unknown): string {
  if (typeof value === 'string') {
    return value.replace(/\r\n?/g, '\n').trim()
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value)
  }
  return ''
}

/**
 * Split a textual field into paragraphs on blank lines (`\n\n`).
 * Empty paragraphs and whitespace-only entries are dropped.
 */
export function splitParagraphs(value: unknown): string[] {
  const text = cleanString(value)
  if (text === '') {
    return []
  }
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== '')
}

/**
 * Normalize a list of strings: drop empties, coerce non-strings, and remove
 * case-insensitive duplicates (keeping the first occurrence's casing).
 */
export function cleanStringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return []
  }
  const result: string[] = []
  const seen = new Set<string>()
  for (const entry of value) {
    const text = cleanString(entry)
    if (text === '') {
      continue
    }
    const key = text.toLowerCase()
    if (seen.has(key)) {
      continue
    }
    seen.add(key)
    result.push(text)
  }
  return result
}

/**
 * Return a sanitized absolute URL, or `null` when the value is missing,
 * malformed, protocol-relative or uses anything but `http:`/`https:`/`mailto:`.
 */
export function sanitizeUrl(value: unknown): string | null {
  const raw = cleanString(value)
  if (raw === '') {
    return null
  }
  // Reject embedded whitespace/control chars (used to smuggle "java\tscript:").
  if (CONTROL_OR_SPACE.test(raw)) {
    return null
  }
  // Reject protocol-relative URLs ("//evil.example").
  if (raw.startsWith('//')) {
    return null
  }

  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    return null
  }

  const protocol = parsed.protocol.toLowerCase()
  if (!ALLOWED_URL_PROTOCOLS.has(protocol)) {
    return null
  }
  if (protocol === 'mailto:' && parsed.pathname.trim() === '') {
    return null
  }
  return parsed.href
}

/** Return a sanitized e-mail address, or `null` when it does not look valid. */
export function sanitizeEmail(value: unknown): string | null {
  const raw = cleanString(value).replace(/^mailto:/i, '').trim()
  if (raw === '' || !EMAIL_PATTERN.test(raw)) {
    return null
  }
  return raw
}

/**
 * Sanitize an image source.
 * Accepts local relative paths (e.g. "images/x.svg") and absolute `http:`/
 * `https:` URLs. Rejects `javascript:`, `data:`, `vbscript:`, protocol-relative
 * ("//...") and anything with a disallowed scheme.
 */
export function sanitizeImageSrc(value: unknown): string | null {
  const raw = cleanString(value)
  if (raw === '') {
    return null
  }
  if (CONTROL_OR_SPACE.test(raw)) {
    return null
  }
  if (raw.startsWith('//')) {
    return null
  }

  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(raw)
  if (!scheme) {
    // No scheme -> treat as a local relative path.
    return raw
  }

  const protocol = `${scheme[1].toLowerCase()}:`
  if (BLOCKED_IMAGE_PROTOCOLS.has(protocol) || (protocol !== 'http:' && protocol !== 'https:')) {
    return null
  }

  try {
    return new URL(raw).href
  } catch {
    return null
  }
}
