import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const LT = String.fromCharCode(60)
const GT = String.fromCharCode(62)
const DQ = String.fromCharCode(34)
const BS = String.fromCharCode(92)

const SCRIPT_OPEN = LT + 'script type=' + DQ + 'module' + DQ + GT
const SCRIPT_END = LT + '/script'
const SCRIPT_END_UPPER = LT + '/SCRIPT'
const SCRIPT_END_ESCAPED = LT + BS + '/script'
const SCRIPT_END_UPPER_ESCAPED = LT + BS + '/SCRIPT'
const SCRIPT_CLOSE = SCRIPT_END + GT
const STYLE_OPEN = LT + 'style' + GT
const STYLE_END = LT + '/style'
const STYLE_END_ESCAPED = LT + BS + '/style'
const STYLE_CLOSE = STYLE_END + GT
const LINK_OPEN = LT + 'link'

const here = dirname(fileURLToPath(import.meta.url))
const distDir = join(here, '..', 'dist')
const indexPath = join(distDir, 'index.html')

if (!existsSync(indexPath)) {
  console.error('[inline-dist] dist/index.html not found; run vite build first.')
  process.exit(1)
}

const readDist = (href) => readFileSync(join(distDir, href.split('./').join('')), 'utf8')

function replaceElement(html, needle, replacement, kind) {
  const index = html.indexOf(needle)
  if (index === -1) {
    return html
  }
  const open = html.lastIndexOf(LT, index)
  const close = html.indexOf(GT, index) + 1
  let end = close
  if (kind === 'script' && html.slice(close, close + SCRIPT_CLOSE.length) === SCRIPT_CLOSE) {
    end = close + SCRIPT_CLOSE.length
  }
  return html.slice(0, open) + replacement + html.slice(end)
}

function stripModulePreload(html) {
  let result = ''
  let index = 0
  for (;;) {
    const start = html.indexOf(LINK_OPEN, index)
    if (start === -1) {
      return result + html.slice(index)
    }
    const end = html.indexOf(GT, start)
    if (end === -1) {
      return result + html.slice(index)
    }
    const tag = html.slice(start, end + 1)
    result += html.slice(index, start)
    if (tag.indexOf('modulepreload') === -1) {
      result += tag
    }
    index = end + 1
  }
}

let html = readFileSync(indexPath, 'utf8')

const assetsDir = join(distDir, 'assets')
const assets = existsSync(assetsDir) ? readdirSync(assetsDir) : []
const jsFiles = assets.filter((name) => name.endsWith('.js'))
const cssFiles = assets.filter((name) => name.endsWith('.css'))

// 1. Inline stylesheets.
for (const name of cssFiles) {
  const css = readDist('./assets/' + name).split(STYLE_END).join(STYLE_END_ESCAPED)
  html = replaceElement(html, name, STYLE_OPEN + css + STYLE_CLOSE, 'void')
}

// 2. Remove modulepreload hints.
html = stripModulePreload(html)

// 3. Inline scripts (keep type=module: it is deferred, so #root exists in time).
for (const name of jsFiles) {
  const js = readDist('./assets/' + name)
    .split(SCRIPT_END).join(SCRIPT_END_ESCAPED)
    .split(SCRIPT_END_UPPER).join(SCRIPT_END_UPPER_ESCAPED)
  html = replaceElement(html, name, SCRIPT_OPEN + js + SCRIPT_CLOSE, 'script')
}

writeFileSync(indexPath, html, 'utf8')

// 4. Drop the assets folder when nothing references it anymore.
if (html.indexOf('./assets/') === -1 && existsSync(assetsDir)) {
  rmSync(assetsDir, { recursive: true, force: true })
}

console.log('[inline-dist] inlined JS/CSS into dist/index.html')