// The deck draft of the "Create a deck" page: its empty state, and reading it back from browser storage.
// See deck-file.js for the shape of a draft. Here `id` stays empty until someone types their own.

const TEXT_FIELDS = ['id', 'title', 'description', 'date', 'author', 'event']
const LIST_FIELDS = ['audience', 'topics']

export const emptyDraft = () => ({
  ...Object.fromEntries(TEXT_FIELDS.map((key) => [key, ''])),
  ...Object.fromEntries(LIST_FIELDS.map((key) => [key, []])),
  items: [],
})

const isText = (value) => typeof value === 'string'
const isTextList = (value) => Array.isArray(value) && value.every(isText)

/**
 * Reads a stored draft. Whatever is damaged, or no longer exists since the site was updated, is left out:
 * facet values missing from `facets` and shared slides missing from `paths`.
 */
export function restoreDraft(stored, facets, paths) {
  const draft = emptyDraft()
  let saved
  try {
    saved = JSON.parse(stored)
  } catch {
    return draft
  }
  if (typeof saved !== 'object' || saved === null) return draft

  for (const key of TEXT_FIELDS) if (isText(saved[key])) draft[key] = saved[key]
  for (const key of LIST_FIELDS)
    if (isTextList(saved[key])) draft[key] = saved[key].filter((value) => Object.hasOwn(facets[key], value))
  if (Array.isArray(saved.items))
    draft.items = saved.items.flatMap((item) => {
      if (item?.type === 'shared' && paths.includes(item.path)) return [{ type: 'shared', path: item.path }]
      if (item?.type === 'custom' && isText(item.title) && isTextList(item.bullets))
        return [{ type: 'custom', title: item.title, bullets: item.bullets }]
      if (item?.type === 'placeholder' && isText(item.text)) return [{ type: 'placeholder', text: item.text }]
      return []
    })
  return draft
}
