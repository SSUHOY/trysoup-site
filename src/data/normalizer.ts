import type {
  FeatureItem,
  HighlightItem,
  NormalizedCompany,
  NormalizedLink,
  NormalizedProject,
  NormalizedSiteData,
} from './schema.ts'
import {
  cleanString,
  cleanStringList,
  sanitizeEmail,
  sanitizeImageSrc,
  sanitizeUrl,
  splitParagraphs,
} from './sanitizer.ts'

/** Narrow an unknown value to a plain object (not `null`, not an array). */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Read the first present key from a record (used for `status_note` aliases). */
function readField(record: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(record, key)) {
      return record[key]
    }
  }
  return undefined
}

/** Map a list through a per-item normalizer, dropping rejected (`null`) items. */
function normalizeList<T>(value: unknown, normalizeItem: (raw: unknown) => T | null): T[] {
  if (!Array.isArray(value)) {
    return []
  }
  const result: T[] = []
  for (const entry of value) {
    const item = normalizeItem(entry)
    if (item !== null) {
      result.push(item)
    }
  }
  return result
}

function normalizeLink(raw: unknown): NormalizedLink | null {
  if (!isRecord(raw)) {
    return null
  }
  const url = sanitizeUrl(raw.url)
  const rawUrlText = cleanString(raw.url)
  const label = cleanString(raw.label) || url || rawUrlText
  if (url === null && label === '') {
    return null
  }
  return { kind: cleanString(raw.kind), label, url }
}

function normalizeHighlight(raw: unknown): HighlightItem | null {
  if (!isRecord(raw)) {
    return null
  }
  const value = cleanString(raw.value)
  const label = cleanString(raw.label)
  if (value === '' && label === '') {
    return null
  }
  return { value, label }
}

function normalizeFeature(raw: unknown): FeatureItem | null {
  if (!isRecord(raw)) {
    return null
  }
  const title = cleanString(raw.title)
  const text = cleanString(raw.text)
  if (title === '' && text === '') {
    return null
  }
  return { title, text }
}

function normalizeLinkList(value: unknown): NormalizedLink[] {
  const links = normalizeList(value, normalizeLink)
  const result: NormalizedLink[] = []
  const seen = new Set<string>()
  for (const link of links) {
    const key = `${link.url ?? ''}\u0000${link.label.toLowerCase()}`
    if (seen.has(key)) {
      continue
    }
    seen.add(key)
    result.push(link)
  }
  return result
}

function normalizeCompany(raw: unknown): NormalizedCompany {
  const record = isRecord(raw) ? raw : {}
  const contact = isRecord(record.contact) ? record.contact : {}
  return {
    name: cleanString(record.name),
    tagline: cleanString(record.tagline),
    about: splitParagraphs(record.about),
    email: sanitizeEmail(contact.email),
    links: normalizeLinkList(record.links),
  }
}

/**
 * Normalize a single raw project. Only `id` is strictly required to keep a
 * project (it is the routing key); every other field collapses to its empty
 * form. Returns `null` when the project has no usable id.
 */
function normalizeProject(raw: unknown): NormalizedProject | null {
  if (!isRecord(raw)) {
    return null
  }
  const id = cleanString(raw.id)
  if (id === '') {
    return null
  }
  return {
    id,
    name: cleanString(raw.name),
    tagline: cleanString(raw.tagline),
    summary: cleanString(raw.summary),
    description: splitParagraphs(raw.description),
    audience: cleanString(raw.audience),
    status: cleanString(raw.status),
    statusNote: cleanString(readField(raw, 'status_note', 'status note', 'statusNote')),
    category: cleanString(raw.category),
    tags: cleanStringList(raw.tags),
    license: cleanString(raw.license),
    install: cleanString(raw.install),
    links: normalizeLinkList(raw.links),
    highlights: normalizeList(raw.highlights, normalizeHighlight),
    features: normalizeList(raw.features, normalizeFeature),
    image: sanitizeImageSrc(raw.image),
    parentId: cleanString(raw.parent) || null,
    childrenIds: [],
    featured: raw.featured === true,
    updated: cleanString(raw.updated),
  }
}

/**
 * Second pass: turn raw `parent` references into a consistent, bidirectional
 * hierarchy built purely from the parsed projects.
 *
 * - a `parent` that does not exist in the set is dropped to `null`;
 * - a project can never be its own parent;
 * - reference cycles (A -> B -> A) are broken;
 * - `childrenIds` is filled in data order, without duplicates.
 */
function linkHierarchy(projects: NormalizedProject[]): void {
  const byId = new Map<string, NormalizedProject>()
  for (const project of projects) {
    if (!byId.has(project.id)) {
      byId.set(project.id, project)
    }
  }

  for (const project of projects) {
    if (project.parentId === project.id) {
      project.parentId = null
      continue
    }
    if (project.parentId !== null && !byId.has(project.parentId)) {
      project.parentId = null
    }
  }

  // Break cycles by walking up each chain and clearing the link that closes it.
  for (const project of projects) {
    if (project.parentId === null) {
      continue
    }
    const seen = new Set<string>([project.id])
    let cursorId: string | null = project.parentId
    while (cursorId !== null) {
      if (seen.has(cursorId)) {
        project.parentId = null
        break
      }
      seen.add(cursorId)
      const cursor = byId.get(cursorId)
      cursorId = cursor ? cursor.parentId : null
    }
  }

  for (const project of projects) {
    if (project.parentId === null) {
      continue
    }
    const parent = byId.get(project.parentId)
    if (parent && !parent.childrenIds.includes(project.id)) {
      parent.childrenIds.push(project.id)
    }
  }
}

/**
 * Entry point: turn an arbitrary parsed JSON value into `NormalizedSiteData`.
 * Never throws and never produces `null`/`undefined` inside the result.
 */
export function normalizeSiteData(raw: unknown): NormalizedSiteData {
  const record = isRecord(raw) ? raw : {}
  const rawProjects = Array.isArray(record.projects) ? record.projects : []

  const projects: NormalizedProject[] = []
  const seenIds = new Set<string>()
  for (const entry of rawProjects) {
    const project = normalizeProject(entry)
    if (project === null || seenIds.has(project.id)) {
      continue
    }
    seenIds.add(project.id)
    projects.push(project)
  }

  linkHierarchy(projects)

  return {
    company: normalizeCompany(record.company),
    projects,
  }
}
