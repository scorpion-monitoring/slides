// Faceted search without any DOM, so that it can be tested on its own.
// Values of one facet are combined with OR, different facets and the search text with AND.

export const FACETS = [
  { key: 'audience', label: 'Audience', values: (deck) => deck.audience },
  { key: 'topics', label: 'Topic', values: (deck) => deck.topics },
  { key: 'year', label: 'Date', values: (deck) => [deck.date.slice(0, 4)] },
]

export const emptyQuery = () => ({ text: '', audience: [], topics: [], year: [] })

export const labelOf = (labels, key, value) => labels[key]?.[value] ?? value

function matchesText(deck, text, labels) {
  const haystack = [
    deck.title,
    deck.description,
    deck.author,
    deck.event,
    deck.date,
    ...deck.audience.map((value) => labelOf(labels, 'audience', value)),
    ...deck.topics.map((value) => labelOf(labels, 'topics', value)),
  ]
    .join(' ')
    .toLowerCase()
  return text
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word))
}

export function search(decks, query, labels, ignoredFacet) {
  return decks.filter(
    (deck) =>
      matchesText(deck, query.text, labels) &&
      FACETS.every(
        ({ key, values }) =>
          key === ignoredFacet ||
          query[key].length === 0 ||
          values(deck).some((value) => query[key].includes(value)),
      ),
  )
}

/** The options of each facet. A count says how many decks the option would show, given the other facets. */
export function facetOptions(decks, query, labels) {
  return FACETS.map(({ key, label, values }) => {
    const present = new Set(decks.flatMap(values))
    const order =
      key === 'year' ? [...present].sort().reverse() : Object.keys(labels[key]).filter((v) => present.has(v))
    const candidates = search(decks, query, labels, key)
    return {
      key,
      label,
      options: order.map((value) => ({
        value,
        label: labelOf(labels, key, value),
        count: candidates.filter((deck) => values(deck).includes(value)).length,
      })),
    }
  })
}

export function queryToParams(query) {
  const params = new URLSearchParams()
  if (query.text.trim()) params.set('q', query.text.trim())
  for (const { key } of FACETS) for (const value of query[key]) params.append(key, value)
  return params
}

/** Reads a query from URL parameters and drops facet values that no deck has. */
export function paramsToQuery(params, decks) {
  const query = { ...emptyQuery(), text: params.get('q') ?? '' }
  for (const { key, values } of FACETS) {
    const present = new Set(decks.flatMap(values))
    query[key] = [...new Set(params.getAll(key))].filter((value) => present.has(value))
  }
  return query
}
