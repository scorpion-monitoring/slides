// Reads the decks and checks everything Slidev does not: metadata, facet values and `src:` imports.
// Slidev drops a slide whose import is broken without a warning, so the check here is the only one.
import fs from 'node:fs'
import path from 'node:path'
import { parse, parseRangeString } from '@slidev/parser'
import { parse as parseYaml } from 'yaml'
import { ROOT } from './site.mjs'

export const LIST_FACETS = ['audience', 'topics']
const REQUIRED = ['title', 'description', 'author']
const RESERVED_IDS = ['assets'] // used by the landing page build

const isDate = (text) => {
  const date = new Date(`${text}T00:00:00Z`)
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(text) &&
    !Number.isNaN(date.valueOf()) &&
    date.toISOString().startsWith(text)
  )
}

function markdownFiles(dir) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { recursive: true })
    .filter((name) => name.endsWith('.md'))
    .map((name) => path.join(dir, name))
}

/** Returns `{ decks, facets, problems, warnings }`; decks are sorted newest first. */
export async function loadDecks(root = ROOT) {
  const problems = []
  const warnings = []
  const relative = (file) => path.relative(root, file)
  const facets = parseYaml(fs.readFileSync(path.join(root, 'facets.yaml'), 'utf8'))

  const parsed = new Map()
  const read = (file) => {
    if (!parsed.has(file)) parsed.set(file, parse(fs.readFileSync(file, 'utf8'), file))
    return parsed.get(file)
  }

  const used = new Set()
  async function checkImports(file, chain = [file]) {
    for (const slide of (await read(file)).slides) {
      const src = slide.frontmatter.src
      if (!src) continue
      const [target, range] = String(src).split('#')
      const where = `${relative(file)}: src "${src}"`
      if (!/^\.{1,2}\//.test(target)) {
        problems.push(`${where} must be a relative path starting with ./ or ../`)
        continue
      }
      const imported = path.resolve(path.dirname(file), target)
      if (!fs.existsSync(imported) || !fs.statSync(imported).isFile()) {
        problems.push(`${where} does not exist`)
        continue
      }
      if (chain.includes(imported)) {
        problems.push(`${where} imports itself`)
        continue
      }
      used.add(imported)
      if (range !== undefined) {
        const count = (await read(imported)).slides.length
        // parseRangeString() cuts a range at the last slide, so look at the numbers as written.
        const numbers = (range.match(/\d+/g) ?? []).map(Number)
        if (
          !/^\d+(-\d*)?(,\d+(-\d*)?)*$/.test(range) ||
          numbers.some((n) => n < 1 || n > count) ||
          parseRangeString(count, range).length === 0
        )
          problems.push(`${where} selects slides that do not exist (the file has ${count})`)
      }
      await checkImports(imported, [...chain, imported])
    }
  }

  const decks = []
  const decksDir = path.join(root, 'decks')
  for (const entry of fs.readdirSync(decksDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const id = entry.name
    const file = path.join(decksDir, id, 'slides.md')
    if (!fs.existsSync(file)) {
      problems.push(`decks/${id}: slides.md is missing`)
      continue
    }
    const meta = (await read(file)).slides[0]?.frontmatter ?? {}
    const problem = (text) => problems.push(`${relative(file)}: ${text}`)

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || RESERVED_IDS.includes(id))
      problem(`"${id}" cannot be a deck id; use lower-case words joined by hyphens`)
    for (const key of REQUIRED)
      if (typeof meta[key] !== 'string' || !meta[key].trim()) problem(`${key} is missing`)
    const date = meta.date instanceof Date ? meta.date.toISOString().slice(0, 10) : String(meta.date)
    if (!isDate(date)) problem('date must be a date like 2026-12-15')
    for (const facet of LIST_FACETS) {
      if (!Array.isArray(meta[facet]) || meta[facet].length === 0) {
        problem(`${facet} must be a list with at least one value`)
        continue
      }
      for (const value of meta[facet])
        if (!Object.hasOwn(facets[facet], value))
          problem(`${facet} value "${value}" is not in facets.yaml`)
    }
    await checkImports(file)

    decks.push({
      id,
      title: meta.title,
      description: meta.description,
      author: meta.author,
      date,
      event: meta.event ?? null,
      audience: meta.audience,
      topics: meta.topics,
    })
  }

  for (const file of markdownFiles(path.join(root, 'slides')))
    if (!used.has(file)) warnings.push(`${relative(file)} is not used by any deck`)

  decks.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
  return { decks, facets, problems, warnings }
}

/** Like loadDecks(), but stops on any problem. */
export async function loadValidDecks(root) {
  const result = await loadDecks(root)
  if (result.problems.length) throw new Error(`Invalid decks:\n  ${result.problems.join('\n  ')}`)
  return result
}
