// Reads the decks and checks everything Slidev does not: metadata, facet values and `src:` imports.
// Slidev drops a slide whose import is broken without a warning, so the check here is the only one.
import fs from 'node:fs'
import path from 'node:path'
import { parse, parseRangeString } from '@slidev/parser'
import { load } from '@slidev/parser/fs'
import { parse as parseYaml } from 'yaml'
import { metadataProblems } from './deck-rules.mjs'
import { ROOT } from './site.mjs'

function markdownFiles(dir) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { recursive: true })
    .filter((name) => name.endsWith('.md'))
    .map((name) => path.join(dir, name))
}

/**
 * Returns `{ decks, facets, sharedSlides, problems, unfinished, warnings }`; decks are sorted newest first.
 * `sharedSlides` has the path below slides/ and the slide titles of each shared file.
 * `unfinished` lists the slides marked `placeholder: true`. Only `pnpm check` rejects them, so that
 * `pnpm dev` still shows a deck while someone finishes it.
 */
export async function loadDecks(root = ROOT) {
  const problems = []
  const unfinished = new Set()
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
    for (const [index, slide] of (await read(file)).slides.entries()) {
      if (slide.frontmatter.placeholder)
        unfinished.add(`${relative(file)}: slide ${index + 1} of this file is a placeholder; replace it`)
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
    const date = meta.date instanceof Date ? meta.date.toISOString().slice(0, 10) : String(meta.date)
    for (const { text } of metadataProblems(id, { ...meta, date }, facets))
      problems.push(`${relative(file)}: ${text}`)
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

  const sharedSlides = []
  const sharedDir = path.join(root, 'slides')
  for (const file of markdownFiles(sharedDir).sort()) {
    if (!used.has(file)) warnings.push(`${relative(file)} is not used by any deck`)
    sharedSlides.push({
      path: path.relative(sharedDir, file).split(path.sep).join('/'),
      // Slidev's loader follows imports inside the file, so there is one title per slide shown.
      titles: (await load({ userRoot: root }, file)).slides.map((slide) => slide.title || 'Untitled slide'),
    })
  }

  decks.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
  return { decks, facets, sharedSlides, problems, unfinished: [...unfinished], warnings }
}

/** Like loadDecks(), but stops on any problem. Unfinished slides are allowed. */
export async function loadValidDecks(root) {
  const result = await loadDecks(root)
  if (result.problems.length) throw new Error(`Invalid decks:\n  ${result.problems.join('\n  ')}`)
  return result
}
