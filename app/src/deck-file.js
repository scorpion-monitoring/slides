// Turns a deck draft into the text of its `slides.md`, without DOM, so that it can be tested on its own.
//
// A draft is `{ id, title, description, date, author, event, audience, topics, items }`. Items are
//   { type: 'shared', path }           path below slides/, for example 'intro/features.md'
//   { type: 'custom', title, bullets } bullets is a list of strings
//   { type: 'placeholder', text }      says which slide is needed; one line becomes one bullet
import { metadataProblems } from '../../scripts/lib/deck-rules.mjs'

// GitHub answers with an error somewhere above 6000 characters, and earlier when it has to encode the
// link again for the sign-in page.
const MAX_LINK_LENGTH = 4000

const oneLine = (text) => text.replace(/\s+/g, ' ').trim()
const filled = (lines) => lines.map(oneLine).filter(Boolean)

/**
 * Escapes text so that Slidev shows it as typed: no Markdown, HTML, formulas or Vue expressions.
 * Slidev still turns web addresses into links and `--` into a dash, as on every slide.
 */
export function plainText(text) {
  return (
    oneLine(text)
      .replace(/[\\`*[\]$~^]/g, '\\$&')
      // An underscore inside a word is harmless, and escaping it would break links.
      .replace(/(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, '\\_')
      .replace(/&(?=#?\w+;)/g, '&amp;')
      // Not `\<`: Slidev looks for `<!--` without regard to backslashes.
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      // Vue would still see `{{` if the braces were written as character references.
      .replace(/\{(?=\{)/g, '{<!-- -->')
      // List markers, headings, rules and Slidev's `::slot::` at the start, and the closing #s of a
      // heading at the end.
      .replace(/^([-+#=]|::)/, '\\$&')
      .replace(/^(\d+)([.)])/, '$1\\$2')
      .replace(/ (#+)$/, ' \\$1')
  )
}

const bulletList = (lines) => filled(lines).map((line) => `- ${plainText(line)}\n`).join('')

function slideText(item) {
  switch (item.type) {
    case 'shared':
      return `---\nsrc: ../../slides/${item.path}\n---\n`
    case 'custom': {
      const bullets = bulletList(item.bullets)
      return `---\n\n# ${plainText(item.title)}\n${bullets && `\n${bullets}`}`
    }
    case 'placeholder':
      return `---\nplaceholder: true\n---\n\n# To do: add this slide\n\n${bulletList(item.text.split('\n'))}`
    default:
      throw new Error(`Unknown item type "${item.type}"`)
  }
}

/** The text of the deck's `slides.md`. Expects a draft without draftProblems(). */
export function deckFile(draft) {
  // A JSON string is also a YAML string, whatever it contains.
  const string = (key) => (draft[key]?.trim() ? [`${key}: ${JSON.stringify(oneLine(draft[key]))}`] : [])
  const headmatter = [
    'theme: ../../theme',
    ...string('title'),
    ...string('description'),
    `date: ${draft.date}`,
    ...string('author'),
    ...string('event'),
    `audience: [${draft.audience.join(', ')}]`,
    `topics: [${draft.topics.join(', ')}]`,
    'layout: cover',
  ].join('\n')
  const cover = `---\n${headmatter}\n---\n\n# ${plainText(draft.title)}\n`
  return [cover, ...draft.items.map(slideText)].join('\n')
}

/** What stops the draft from becoming a deck, as `{ field, text }`; problems of an item also have `index`. */
export function draftProblems(draft, facets, takenIds) {
  const problems = metadataProblems(draft.id, draft, facets)
  if (takenIds.includes(draft.id))
    problems.push({ field: 'id', text: `there is already a deck with the id "${draft.id}"` })
  if (draft.items.length === 0) problems.push({ field: 'items', text: 'add at least one slide' })
  draft.items.forEach((item, index) => {
    if (item.type === 'custom' && !item.title.trim())
      problems.push({ field: 'items', index, text: 'the slide needs a title' })
    if (item.type === 'placeholder' && !item.text.trim())
      problems.push({ field: 'items', index, text: 'describe the slide that is needed' })
  })
  return problems
}

/** A deck id made from the title. It can be empty, or taken by another deck. */
export function suggestId(title) {
  return title
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * The link to GitHub's page for a new file. `prefilled` is false if the deck is too long for a link;
 * the page then has only the file name, and the text has to be pasted.
 */
export function githubLink(draft, repository, branch = 'main') {
  const link = (params) => `${repository}/new/${branch}?${new URLSearchParams(params)}`
  const filename = `decks/${draft.id}/slides.md`
  const url = link({ filename, value: deckFile(draft) })
  return url.length <= MAX_LINK_LENGTH ? { url, prefilled: true } : { url: link({ filename }), prefilled: false }
}
