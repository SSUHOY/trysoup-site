/**
 * Normalized (safe, UI-ready) shapes for the site data.
 *
 * The raw `./site.json` payload is untrusted and may be missing fields,
 * contain `null`/`""`/`[]`, unknown keys or hostile values. Everything the
 * UI consumes goes through `normalizeSiteData`, which guarantees these
 * shapes: strings are always strings (never `null`/`undefined`), lists are
 * always arrays, and any absent field is collapsed to a single empty form.
 */

export interface NormalizedLink {
  /** Free-form kind from the data (e.g. "github", "docs", ""). */
  kind: string
  /** Plain-text label shown to the user. Never empty when the link is kept. */
  label: string
  /** Sanitized absolute URL (http/https/mailto) or `null` when unsafe/invalid. */
  url: string | null
}

export interface HighlightItem {
  value: string
  label: string
}

export interface FeatureItem {
  title: string
  text: string
}

export interface NormalizedProject {
  id: string
  name: string
  tagline: string
  summary: string
  /** `description` split on blank lines (`\n\n`), one entry per paragraph. */
  description: string[]
  audience: string
  status: string
  /** Comes from `status_note` or `"status note"`. */
  statusNote: string
  category: string
  tags: string[]
  license: string
  install: string
  links: NormalizedLink[]
  highlights: HighlightItem[]
  features: FeatureItem[]
  /** Sanitized image source (local relative path or http/https) or `null`. */
  image: string | null
  /** Resolved parent id, or `null` when absent/unknown/self-referencing. */
  parentId: string | null
  /** Ids of projects whose `parent` points at this project (built in pass 2). */
  childrenIds: string[]
  featured: boolean
  updated: string
}

export interface NormalizedCompany {
  name: string
  tagline: string
  /** `about` split on blank lines, one entry per paragraph. */
  about: string[]
  email: string | null
  links: NormalizedLink[]
}

export interface NormalizedSiteData {
  company: NormalizedCompany
  projects: NormalizedProject[]
}
