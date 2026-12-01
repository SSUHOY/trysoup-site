/**
 * Generate a data set with exactly 40 unique projects for Lighthouse / manual
 * testing. Output: fixtures/site.40.json
 *
 * The data is intentionally generic and fictional (no real company names,
 * descriptions, ids or links), so the fixture never leaks product data into the
 * build. Every project gets a UNIQUE `id` (required by hash routing:
 * `#/projects/<id>` and React keys), so none of them are de-duplicated.
 *
 * Run: node scripts/generate-site-40.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const outputPath = join(here, '..', 'fixtures', 'site.40.json')

const statuses = ['released', 'beta', 'in_development', 'archived']
const categories = ['Developer tool', 'Desktop app', 'Security', 'Research', 'Service']
const tagPool = [
  'CLI',
  'Local AI',
  'Fine-tuning',
  'Security',
  'Desktop',
  'API',
  'Open source',
  'GPU',
  'Offline',
  'Automation',
]
// 10 adjectives x 4 nouns = 40 unique names (index i -> adjective i%10, noun floor(i/10)).
const adjectives = ['Nimbus', 'Cobalt', 'Fable', 'Quartz', 'Verdant', 'Lumen', 'Cinder', 'Halcyon', 'Umbra', 'Ravel']
const nouns = ['Forge', 'Beacon', 'Harbor', 'Compass']

const pickTag = (i, k) => tagPool[(i * 3 + k * 4) % tagPool.length]

function buildProject(i) {
  const n = i + 1
  const num = String(n).padStart(2, '0')
  const id = `proj-${num}`
  const name = `${adjectives[i % 10]} ${nouns[Math.floor(i / 10)]}`
  const status = statuses[i % statuses.length]
  const category = categories[i % categories.length]
  const tags = [pickTag(i, 0), pickTag(i, 1), pickTag(i, 2)].filter(
    (tag, index, list) => list.indexOf(tag) === index,
  )
  const hasInstall = status === 'released' || status === 'beta'

  const project = {
    id,
    name,
    tagline: `${name} keeps local work fast, private and predictable.`,
    summary:
      `A compact tool that helps teams ${pickTag(i, 0).toLowerCase()} and ` +
      `${pickTag(i, 2).toLowerCase()} without leaving their own machines.`,
    description:
      `${name} runs entirely on the machine you already have. You describe the ` +
      `task, run one command, and get a clear result you can review.\n\n` +
      `It is built for people who care about ${pickTag(i, 1).toLowerCase()} and ` +
      `want to keep their data local. Nothing leaves your computer by default.`,
    audience: 'Developers, researchers and small teams who value privacy and speed.',
    status,
    status_note: `Preview build ${num}`,
    category,
    tags,
    license: i % 3 === 0 ? 'Apache-2.0' : i % 3 === 1 ? 'MIT' : 'GPL-3.0',
    install: hasInstall ? `pip install ${id}` : null,
    links: [
      { kind: 'docs', label: 'Documentation', url: `https://example.com/${id}/docs` },
      { kind: 'github', label: 'Source', url: `https://example.com/${id}/source` },
    ],
    highlights: [
      { value: `${10 + n} ms`, label: 'median response time in local runs' },
      { value: `${n * 3}`, label: 'ready-made templates included' },
    ],
    features: [
      { title: 'Local first', text: `${name} processes everything on your own hardware.` },
      { title: 'One command', text: 'Start a run without editing any configuration files.' },
      { title: 'Clear output', text: 'Every run produces a short, reviewable summary.' },
    ],
    image: null,
    parent: i === 1 ? 'proj-01' : i === 2 ? 'proj-01' : null,
    featured: i % 6 === 0,
    updated: `2026-0${(i % 9) + 1}-1${i % 10}`,
  }
  return project
}

const projects = Array.from({ length: 40 }, (_, i) => buildProject(i))

const data = {
  schema: 1,
  company: {
    name: 'Fernlight Systems',
    tagline: 'Small, private tools that stay on your own machine.',
    about:
      'Fernlight Systems builds lightweight, open-source tools for people who ' +
      'work with data and models on their own computers.\n\n' +
      'This data set is a generic 40-project fixture used for performance and ' +
      'layout testing. Replace it with the real data set when needed.',
    contact: { email: 'hello@fernlight.example' },
    links: [
      { kind: 'github', label: 'GitHub', url: 'https://example.com/fernlight' },
      { kind: 'community', label: 'Community', url: 'https://example.com/fernlight/chat' },
    ],
  },
  projects,
}

mkdirSync(dirname(outputPath), { recursive: true })
writeFileSync(outputPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8')

const ids = new Set(projects.map((project) => project.id))
console.log(`Wrote ${projects.length} projects (${ids.size} unique ids) to ${outputPath}`)
