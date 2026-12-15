// The rules for deck ids and metadata. `pnpm check` and the landing page share them, so no Node imports here.

const LIST_FACETS = ['audience', 'topics']
const REQUIRED = ['title', 'description', 'author']
const RESERVED_IDS = ['assets', 'create'] // used by the landing page build

const isDate = (text) => {
  const date = new Date(`${text}T00:00:00Z`)
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(text) &&
    !Number.isNaN(date.valueOf()) &&
    date.toISOString().startsWith(text)
  )
}

/** Returns `{ field, text }` for each broken rule. `meta.date` is a string. */
export function metadataProblems(id, meta, facets) {
  const problems = []
  const problem = (field, text) => problems.push({ field, text })

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || RESERVED_IDS.includes(id))
    problem('id', `"${id}" cannot be a deck id; use lower-case words joined by hyphens`)
  for (const key of REQUIRED)
    if (typeof meta[key] !== 'string' || !meta[key].trim()) problem(key, `${key} is missing`)
  // Slidev renders the title as Markdown and Vue for its slide overview; these would break the build.
  if (/\{\{|<[a-z!/?]/i.test(meta.title)) problem('title', 'title cannot contain "{{" or HTML tags')
  if (!isDate(meta.date)) problem('date', 'date must be a date like 2026-12-15')
  for (const facet of LIST_FACETS) {
    if (!Array.isArray(meta[facet]) || meta[facet].length === 0) {
      problem(facet, `${facet} must be a list with at least one value`)
      continue
    }
    for (const value of meta[facet])
      if (!Object.hasOwn(facets[facet], value))
        problem(facet, `${facet} value "${value}" is not in facets.yaml`)
  }
  return problems
}
