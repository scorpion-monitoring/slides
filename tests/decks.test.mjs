import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { loadDecks } from '../scripts/lib/decks.mjs'
import { siteBase } from '../scripts/lib/site.mjs'

const META = `title: T
description: D
author: A
date: 2026-01-02
audience: [dev]
topics: [api]`

/** Loads a temporary hub with one deck made of `meta` and one import per entry of `imports`. */
async function load(t, { meta = META, imports = [], id = 'deck', files = {} } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'slides-'))
  t.after(() => fs.rmSync(root, { recursive: true }))
  const all = {
    'facets.yaml': 'audience: { dev: Developers }\ntopics: { api: API }\n',
    'slides/two.md': '# One\n\n---\n\n# Two\n',
    [`decks/${id}/slides.md`]:
      `---\n${meta}\n---\n\n# Cover\n` + imports.map((src) => `\n---\nsrc: ${src}\n---\n`).join(''),
    ...files,
  }
  for (const [name, text] of Object.entries(all)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
    fs.writeFileSync(path.join(root, name), text)
  }
  return loadDecks(root)
}

test('a valid deck has no problems', async (t) => {
  const imports = ['../../slides/two.md', '../../slides/two.md#2', '../../slides/two.md#1-2']
  const { decks, problems, warnings } = await load(t, { imports })
  assert.deepEqual(problems, [])
  assert.deepEqual(warnings, [])
  assert.equal(decks[0].date, '2026-01-02')
})

test('broken imports are reported', async (t) => {
  for (const [src, message] of [
    ['../../slides/missing.md', /does not exist/],
    ['../../slides/two.md#3', /selects slides that do not exist/],
    ['../../slides/two.md#1-3', /selects slides that do not exist/],
    ['/slides/two.md', /relative path/],
  ]) {
    const { problems } = await load(t, { imports: [src] })
    assert.equal(problems.length, 1, src)
    assert.match(problems[0], message)
  }
})

test('imports inside shared slides are checked too', async (t) => {
  const { problems } = await load(t, {
    imports: ['../../slides/outer.md'],
    files: { 'slides/outer.md': '---\nsrc: ./missing.md\n---\n' },
  })
  assert.match(problems[0], /slides\/outer\.md.*does not exist/)
})

test('bad metadata is reported', async (t) => {
  for (const [from, to, message] of [
    ['title: T\n', '', /title is missing/],
    ['2026-01-02', '2026-02-31', /date must be/],
    ['[dev]', '[devs]', /"devs" is not in facets\.yaml/],
    ['[api]', 'api', /topics must be a list/],
  ]) {
    const { problems } = await load(t, { meta: META.replace(from, to) })
    assert.equal(problems.length, 1, to)
    assert.match(problems[0], message)
  }
  for (const id of ['assets', 'create'])
    assert.match((await load(t, { id })).problems[0], /cannot be a deck id/)
})

test('unused shared slides are a warning', async (t) => {
  const { problems, warnings } = await load(t)
  assert.deepEqual(problems, [])
  assert.match(warnings[0], /slides\/two\.md is not used/)
})

test('shared slides are listed with the title of every slide', async (t) => {
  const { sharedSlides } = await load(t, { files: { 'slides/a/b.md': 'No heading\n\n---\nsrc: ../two.md#2\n---\n' } })
  assert.deepEqual(sharedSlides, [
    { path: 'a/b.md', titles: ['Untitled slide', 'Two'] },
    { path: 'two.md', titles: ['One', 'Two'] },
  ])
})

test('the base path is normalised', () => {
  assert.equal(siteBase(''), '/')
  assert.equal(siteBase('slides'), '/slides/')
  assert.equal(siteBase('/a/b/'), '/a/b/')
})
