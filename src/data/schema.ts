export interface NormalizedLink {
  kind: string
  label: string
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
  description: string[]
  audience: string
  status: string
  statusNote: string
  category: string
  tags: string[]
  license: string
  install: string
  links: NormalizedLink[]
  highlights: HighlightItem[]
  features: FeatureItem[]
  image: string | null
  parentId: string | null
  childrenIds: string[]
  featured: boolean
  updated: string
}

export interface NormalizedCompany {
  name: string
  tagline: string
  about: string[]
  email: string | null
  links: NormalizedLink[]
}

export interface NormalizedSiteData {
  company: NormalizedCompany
  projects: NormalizedProject[]
}
