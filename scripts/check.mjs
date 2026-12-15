import { loadDecks } from './lib/decks.mjs'

const { decks, problems, warnings } = await loadDecks()
for (const text of warnings) console.warn(`warning: ${text}`)
for (const text of problems) console.error(`error: ${text}`)
console.log(`${decks.length} deck(s), ${problems.length} error(s), ${warnings.length} warning(s)`)
if (problems.length) process.exitCode = 1
