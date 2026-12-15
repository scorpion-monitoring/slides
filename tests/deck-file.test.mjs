import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { parse } from '@slidev/parser'
import { deckFile, draftProblems, githubLink, plainText, suggestId } from '../app/src/deck-file.js'
import { loadDecks, loadValidDecks } from '../scripts/lib/decks.mjs'

const facets = { audience: { dev: 'Developers' }, topics: { api: 'API', ops: 'Operations' } }
const shared = { type: 'shared', path: 'intro/one.md' }
const draft = (changes) => ({
  id: 'my-deck',
  title: 'My deck',
  description: 'What it is about',
  date: '2026-01-02',
  author: 'A',
  event: '',
  audience: ['dev'],
  topics: ['api', 'ops'],
  items: [shared],
  ...changes,
})

/** Writes the generated deck into a temporary hub and returns its folder. */
function hub(t, text) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'slides-'))
  t.after(() => fs.rmSync(root, { recursive: true }))
  for (const [name, content] of Object.entries({
    'facets.yaml': JSON.stringify(facets),
    'slides/intro/one.md': '# One\n',
    'decks/my-deck/slides.md': text,
  })) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
    fs.writeFileSync(path.join(root, name), content)
  }
  return root
}

test('the file looks like a handwritten deck', () => {
  const items = [shared, { type: 'custom', title: 'Our centre', bullets: ['First', ' ', 'Second'] }]
  assert.equal(
    deckFile(draft({ items, event: 'Workshop' })),
    `---
theme: ../../theme
title: "My deck"
description: "What it is about"
date: 2026-01-02
author: "A"
event: "Workshop"
audience: [dev]
topics: [api, ops]
layout: cover
---

# My deck

---
src: ../../slides/intro/one.md
---

---

# Our centre

- First
- Second
`,
  )
})

test('the checker accepts the file and reads the metadata back', async (t) => {
  const title = 'A "quoted": title # with --- { everything } \\ 1 < 2 '
  const items = [shared, { type: 'custom', title: 'No bullets', bullets: [] }, shared]
  const { decks, problems, unfinished } = await loadDecks(hub(t, deckFile(draft({ title, items }))))
  assert.deepEqual([problems, unfinished], [[], []])
  assert.deepEqual(decks[0], {
    id: 'my-deck',
    title: title.trim(),
    description: 'What it is about',
    author: 'A',
    date: '2026-01-02',
    event: null,
    audience: ['dev'],
    topics: ['api', 'ops'],
  })
})

test('a placeholder fails the check but not the development server', async (t) => {
  const items = [shared, { type: 'placeholder', text: 'A map\nwith all sites' }]
  const root = hub(t, deckFile(draft({ items })))
  const { problems, unfinished } = await loadDecks(root)
  assert.deepEqual(problems, [])
  assert.equal(unfinished.length, 1)
  assert.match(unfinished[0], /my-deck\/slides\.md: slide 3 .*placeholder/)
  await loadValidDecks(root)
})

test('typed text cannot add, hide or configure slides', async () => {
  const nasty = ['---', 'a\n---\nsrc: ./x.md\n---\nb', '<!--', '-->', '```', '~~~', '<pre>', '$$', '<style>', '```yaml\na: 1']
  for (const text of nasty) {
    const custom = { type: 'custom', title: text, bullets: [text, text] }
    const items = [custom, { type: 'placeholder', text }, shared]
    const { slides } = await parse(deckFile(draft({ title: text, items })), 'slides.md')
    assert.equal(slides.length, 4, text)
    assert.deepEqual(slides[1].frontmatter, {}, text)
    assert.deepEqual(slides.map((slide) => slide.note ?? ''), ['', '', '', ''], text)
    assert.equal(slides[3].frontmatter.src, '../../slides/intro/one.md', text)
  }
})

test('ordinary text stays readable', () => {
  for (const text of ['R&D in 2026: 50 % more (see p. 3)', 'https://example.org/a_b?c=1&d=2', 'snake_case', 'Issue #5'])
    assert.equal(plainText(text), text)
})

// Each of these was checked in a built deck: the slide shows what was typed.
test('special text is escaped', () => {
  for (const [typed, escaped] of [
    ['{{ 1 }} *a* $x$', '{<!-- -->{ 1 }} \\*a\\* \\$x\\$'],
    ['<b> &amp; _c_', '&lt;b&gt; &amp;amp; \\_c\\_'],
    ['- a', '\\- a'],
    ['1. a', '1\\. a'],
    ['::right::', '\\::right::'],
    ['C #', 'C \\#'],
  ])
    assert.equal(plainText(typed), escaped)
})

test('drafts are checked with the rules for decks and for items', () => {
  const fields = (changes) => draftProblems(draft(changes), facets, ['old']).map((p) => p.field)
  assert.deepEqual(fields({}), [])
  assert.deepEqual(fields({ id: 'old' }), ['id'])
  assert.deepEqual(fields({ id: 'assets' }), ['id'])
  assert.deepEqual(fields({ title: ' ', date: '', audience: [] }), ['title', 'date', 'audience'])
  assert.deepEqual(fields({ title: 'A {{ b }}' }), ['title'])
  assert.deepEqual(fields({ title: 'A <b>' }), ['title'])
  assert.deepEqual(fields({ items: [] }), ['items'])
  const items = [shared, { type: 'custom', title: '', bullets: ['a'] }, { type: 'placeholder', text: '\n' }]
  assert.deepEqual(draftProblems(draft({ items }), facets, []).map((p) => p.index), [1, 2])
})

test('the id comes from the title', () => {
  assert.equal(suggestId('  Scorpion für Größen: 2026! '), 'scorpion-fur-grossen-2026')
  assert.equal(suggestId('???'), '')
})

test('the link carries the file, or only its name if the deck is too long', () => {
  const repository = 'https://github.com/o/r'
  const short = githubLink(draft(), repository)
  const url = new URL(short.url)
  assert.equal(short.prefilled, true)
  assert.equal(url.pathname, '/o/r/new/main')
  assert.equal(url.searchParams.get('filename'), 'decks/my-deck/slides.md')
  assert.equal(url.searchParams.get('value'), deckFile(draft()))

  const long = githubLink(draft({ items: Array(100).fill(shared) }), repository)
  assert.equal(long.prefilled, false)
  assert.equal(new URL(long.url).searchParams.get('value'), null)
})
