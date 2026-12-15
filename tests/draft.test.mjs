import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyDraft, restoreDraft } from '../app/src/draft.js'

const facets = { audience: { dev: 'Developers' }, topics: { api: 'API' } }
const restore = (value) => restoreDraft(JSON.stringify(value), facets, ['a/one.md'])

test('a draft survives storage', () => {
  const draft = {
    ...emptyDraft(),
    title: 'T',
    audience: ['dev'],
    items: [
      { type: 'shared', path: 'a/one.md' },
      { type: 'custom', title: 'C', bullets: ['x', ''] },
      { type: 'placeholder', text: 'P' },
    ],
  }
  assert.deepEqual(restore(draft), draft)
})

test('damaged and outdated parts are left out', () => {
  for (const stored of [null, '', '{', 'null', '3', '[]'])
    assert.deepEqual(restoreDraft(stored, facets, []), emptyDraft(), stored)
  const items = [null, { type: 'shared', path: 'gone.md' }, { type: 'custom', title: 'C' }, { type: 'x' }]
  assert.deepEqual(restore({ title: 3, audience: ['dev', 'gone'], topics: 'api', items }), {
    ...emptyDraft(),
    audience: ['dev'],
  })
})
