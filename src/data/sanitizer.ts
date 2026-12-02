// eslint-disable-next-line no-control-regex -- reject control characters smuggled into untrusted URLs
const CONTROL_OR_SPACE = /[\u0000-\u001f\u007f\s]/

const ALLOWED_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:'])

const BLOCKED_IMAGE_PROTOCOLS = new Set(['javascript:', 'data:', 'vbscript:', 'blob:', 'file:'])

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function cleanString(value: unknown): string {
  if (typeof value === 'string') {
    return value.replace(/\r\n?/g, '\n').trim()
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value)
  }
  return ''
}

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

export function sanitizeUrl(value: unknown): string | null {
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

export function sanitizeEmail(value: unknown): string | null {
  const raw = cleanString(value).replace(/^mailto:/i, '').trim()
  if (raw === '' || !EMAIL_PATTERN.test(raw)) {
    return null
  }
  return raw
}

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
