import { loadDecks } from './lib/decks.mjs'

const { decks, problems, unfinished, warnings } = await loadDecks()
const errors = [...problems, ...unfinished]
for (const text of warnings) console.warn(`warning: ${text}`)
for (const text of errors) console.error(`error: ${text}`)
console.log(`${decks.length} deck(s), ${errors.length} error(s), ${warnings.length} warning(s)`)
if (errors.length) process.exitCode = 1
