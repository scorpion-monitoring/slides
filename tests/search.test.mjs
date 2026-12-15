import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyQuery, facetOptions, paramsToQuery, queryToParams, search } from '../app/src/search.js'

const labels = {
  audience: { dev: 'Developers', admin: 'Administrators' },
  topics: { api: 'API', ops: 'Operations', intro: 'Introduction' },
}
const deck = (id, date, audience, topics, event = null) => ({
  id, date, audience, topics, event, title: `Deck ${id}`, description: '', author: 'A',
})
const decks = [
  deck('one', '2026-05-01', ['dev'], ['api']),
  deck('two', '2026-01-01', ['admin'], ['ops'], 'Workshop'),
  deck('three', '2025-01-01', ['dev', 'admin'], ['ops']),
]
const ids = (query) => search(decks, { ...emptyQuery(), ...query }, labels).map((d) => d.id)

test('an empty query returns every deck', () => assert.equal(ids({}).length, 3))

test('values of one facet are combined with OR, facets with AND', () => {
  assert.deepEqual(ids({ topics: ['api', 'ops'] }), ['one', 'two', 'three'])
  assert.deepEqual(ids({ audience: ['dev'], topics: ['ops'] }), ['three'])
  assert.deepEqual(ids({ year: ['2026'], audience: ['admin'] }), ['two'])
})

test('the text search needs every word and covers event and labels', () => {
  assert.deepEqual(ids({ text: ' WORKSHOP two ' }), ['two'])
  assert.deepEqual(ids({ text: 'developers operations' }), ['three'])
  assert.deepEqual(ids({ text: 'workshop one' }), [])
})

test('counts ignore the own facet but respect the others', () => {
  const [audience, topics, year] = facetOptions(decks, { ...emptyQuery(), audience: ['dev'] }, labels)
  assert.deepEqual(audience.options.map((o) => [o.value, o.count]), [['dev', 2], ['admin', 2]])
  assert.deepEqual(topics.options.map((o) => [o.value, o.count]), [['api', 1], ['ops', 1]])
  assert.deepEqual(year.options.map((o) => o.value), ['2026', '2025'])
})

test('a query survives the URL, and unknown values are dropped', () => {
  const query = { text: 'deck', audience: ['dev', 'admin'], topics: [], year: ['2025'] }
  assert.deepEqual(paramsToQuery(queryToParams(query), decks), query)
  assert.deepEqual(paramsToQuery(new URLSearchParams('audience=nope'), decks), emptyQuery())
})
