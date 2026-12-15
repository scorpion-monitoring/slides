<script setup>
// The "Create a deck" page: pick slides, describe the deck, then open GitHub with the file filled in.
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { decks, facetLabels, repository, sharedSlides } from 'virtual:decks'
import DeckItems from './DeckItems.vue'
import PageFrame from './PageFrame.vue'
import SlideImages from './SlideImages.vue'
import { deckFile, draftProblems, githubLink, suggestId } from './deck-file.js'
import { emptyDraft, restoreDraft } from './draft.js'

const STORAGE_KEY = 'scorpion-deck-draft'
const base = import.meta.env.BASE_URL

// Storage can be switched off in the browser. The page then works without remembering the draft.
const storage = (action) => {
  try {
    return action(localStorage)
  } catch {
    return null
  }
}

let nextKey = 0
const withKey = (item) => ({ ...item, key: nextKey++ })

const stored = storage((s) => s.getItem(STORAGE_KEY))
const draft = ref(restoreDraft(stored, facetLabels, sharedSlides.map(({ path }) => path)))
draft.value.items = draft.value.items.map(withKey)
watch(draft, (value) => storage((s) => s.setItem(STORAGE_KEY, JSON.stringify(value))), { deep: true })

// --- Slides

const titles = new Map(sharedSlides.map((slide) => [slide.path, slide.titles]))
const titlesOf = (path) => titles.get(path)

/** A folder name as a heading; short names are abbreviations such as "kpi". */
const heading = (folder) =>
  folder.length <= 3 ? folder.toUpperCase() : folder[0].toUpperCase() + folder.slice(1).replace(/[-/]/g, ' ')
const groups = Object.entries(
  Object.groupBy(sharedSlides, ({ path }) => path.split('/').slice(0, -1).join('/') || 'other'),
).map(([folder, slides]) => ({ folder, label: heading(folder), slides }))

const used = computed(() => new Set(draft.value.items.map((item) => item.path)))
const deckItems = useTemplateRef('deckItems')
const added = ref('')

function add(item) {
  draft.value.items.push(withKey(item))
  if (item.type === 'shared') added.value = `Added ${titlesOf(item.path)[0]} as slide ${draft.value.items.length}`
  else deckItems.value.edit(draft.value.items.length - 1)
}

// --- Description

const FIELDS = [
  { key: 'title', label: 'Title' },
  { key: 'description', label: 'Description', hint: 'One sentence for the list of decks.' },
  { key: 'date', label: 'Date of the talk', type: 'date' },
  { key: 'author', label: 'Author' },
  { key: 'event', label: 'Event (optional)' },
]
const LISTS = [
  { key: 'audience', label: 'Audience' },
  { key: 'topics', label: 'Topics' },
]

const suggestedId = computed(() => suggestId(draft.value.title))
const deck = computed(() => ({ ...draft.value, id: draft.value.id.trim() || suggestedId.value }))

// --- Checks and result

const form = useTemplateRef('form')
const checked = ref(false)
const problems = computed(() =>
  draftProblems(deck.value, facetLabels, decks.map(({ id }) => id))
    // Without a title there is no suggested id either; asking for the title is enough.
    .filter(({ field }) => field !== 'id' || deck.value.id || draft.value.title.trim()),
)
const shown = computed(() => (checked.value ? problems.value.map((p) => ({ ...p, text: explain(p) })) : []))
const problemOf = (field) => shown.value.find((p) => p.field === field && p.index === undefined)?.text

/** The rules are worded for deck files; say the common cases in words that fit a form. */
function explain({ field, text }) {
  if (field === 'audience' || field === 'topics') return 'Choose at least one.'
  if (field === 'date') return 'Enter a date.'
  if (field === 'id' && !deck.value.id) return 'Enter a short name in lower-case letters.'
  if (field in draft.value && typeof draft.value[field] === 'string' && field !== 'id' && !draft.value[field].trim())
    return 'Fill this in.'
  return `${text[0].toUpperCase()}${text.slice(1)}.`
}

const file = computed(() => (problems.value.length ? '' : deckFile(deck.value)))
const link = computed(() => (problems.value.length ? null : githubLink(deck.value, repository)))
const placeholders = computed(() => draft.value.items.filter(({ type }) => type === 'placeholder').length)

/** Shows what is missing and moves the focus there. Returns whether the deck is complete. */
async function check() {
  checked.value = true
  if (!problems.value.length) return true
  await nextTick()
  form.value.querySelector('[aria-invalid="true"], .needs-slides')?.focus()
  return false
}

async function openGitHub() {
  if (await check()) window.open(link.value.url, '_blank', 'noopener')
}

const copied = ref('')
async function copy() {
  if (!(await check())) return
  try {
    await navigator.clipboard.writeText(file.value)
    copied.value = 'Copied.'
  } catch {
    copied.value = 'The browser did not allow copying. Open “Show the file” and copy the text there.'
  }
}
watch(file, () => (copied.value = ''))

function startOver() {
  if (!confirm('Discard this deck and start again?')) return
  draft.value = emptyDraft()
  checked.value = false
}
</script>

<template>
  <PageFrame title="Create a deck">
    <template #intro>
      Choose slides, describe your talk, and propose the deck on GitHub. Your draft stays in this browser.
    </template>
    <template #action><a :href="base">All slide decks</a></template>

    <main>
      <form ref="form" class="create" novalidate @submit.prevent>
        <section class="columns" aria-labelledby="slides-heading">
          <div>
            <h2 id="slides-heading">1. Choose slides</h2>
            <section v-for="group in groups" :key="group.folder" :aria-label="group.label">
              <h3>{{ group.label }}</h3>
              <ul class="catalogue with-images">
                <li v-for="slide in group.slides" :key="slide.path">
                  <SlideImages :path="slide.path" :titles="slide.titles" />
                  <div class="add">
                    <span v-if="used.has(slide.path)" class="kind">In your deck</span>
                    <button
                      type="button"
                      class="button secondary"
                      :aria-label="`Add ${slide.titles[0]}`"
                      @click="add({ type: 'shared', path: slide.path })"
                    >
                      Add
                    </button>
                  </div>
                </li>
              </ul>
            </section>
            <h3>Something else</h3>
            <ul class="catalogue">
              <li>
                <p><strong>Own slide</strong><br />A title and bullet points, only for this deck.</p>
                <button type="button" class="button secondary" aria-label="Add own slide" @click="add({ type: 'custom', title: '', bullets: [] })">Add</button>
              </li>
              <li>
                <p><strong>Placeholder</strong><br />Describe a slide that someone else should make, for example with a picture.</p>
                <button type="button" class="button secondary" aria-label="Add placeholder" @click="add({ type: 'placeholder', text: '' })">Add</button>
              </li>
            </ul>
            <p class="visually-hidden" role="status">{{ added }}</p>
          </div>

          <div class="deck">
            <h2>Your deck</h2>
            <DeckItems
              ref="deckItems"
              v-model="draft.items"
              :cover-title="draft.title.trim() || 'Made from the title below'"
              :titles-of="titlesOf"
              :problems="shown"
            />
            <p v-if="!draft.items.length" class="needs-slides" :class="{ problem: problemOf('items') }" tabindex="-1">
              {{ problemOf('items') ?? 'No slides yet. Add some from the list.' }}
            </p>
          </div>
        </section>

        <section aria-labelledby="details-heading">
          <h2 id="details-heading">2. Describe the deck</h2>
          <div class="fields">
            <div v-for="{ key, label, hint, type } in FIELDS" :key="key">
              <label :for="key">{{ label }}</label>
              <input
                :id="key"
                v-model="draft[key]"
                :type="type ?? 'text'"
                :aria-invalid="Boolean(problemOf(key))"
                :aria-describedby="`${key}-note`"
              />
              <p :id="`${key}-note`" :class="problemOf(key) ? 'problem' : 'hint'">{{ problemOf(key) ?? hint }}</p>
            </div>
            <div>
              <label for="id">Short name in the web address</label>
              <input
                id="id"
                v-model="draft.id"
                type="text"
                autocapitalize="none"
                spellcheck="false"
                :placeholder="suggestedId"
                :aria-invalid="Boolean(problemOf('id'))"
                aria-describedby="id-note"
              />
              <p id="id-note" :class="problemOf('id') ? 'problem' : 'hint'">
                {{ problemOf('id') ?? `The deck will be at ${base}${deck.id || '…'}/. It cannot change later without breaking links.` }}
              </p>
            </div>
            <fieldset v-for="{ key, label } in LISTS" :key="key" :aria-describedby="`${key}-note`">
              <legend>{{ label }}</legend>
              <label v-for="(name, value) in facetLabels[key]" :key="value">
                <input v-model="draft[key]" type="checkbox" :value="value" :aria-invalid="Boolean(problemOf(key))" />
                {{ name }}
              </label>
              <p :id="`${key}-note`" class="problem">{{ problemOf(key) }}</p>
            </fieldset>
          </div>
        </section>

        <section aria-labelledby="propose-heading">
          <h2 id="propose-heading">3. Propose it on GitHub</h2>
          <p v-if="placeholders">
            Your deck has {{ placeholders === 1 ? 'a placeholder' : `${placeholders} placeholders` }}. You can propose
            it now, but it is published only after someone has written the missing
            {{ placeholders === 1 ? 'slide' : 'slides' }}.
          </p>
          <ol>
            <li v-if="link && !link.prefilled">
              <strong>This deck is too long for a link.</strong> Select <em>Copy the file</em> first.
            </li>
            <li>
              Select <em>Open on GitHub</em> and sign in if asked. If GitHub offers to fork the repository, accept.
            </li>
            <li v-if="link && !link.prefilled">Paste the text into the large empty field.</li>
            <li>The text you see there is your deck. You do not need to change it. Select <em>Commit changes…</em></li>
            <li>
              If GitHub asks, choose <em>Create a new branch</em>. Then select <em>Propose changes</em> and
              <em>Create pull request</em>.
            </li>
          </ol>
          <p class="problem" role="alert">
            {{ shown.length ? 'Something is still missing. The fields above say what.' : '' }}
          </p>
          <div class="finish">
            <button type="button" class="button" @click="openGitHub">Open on GitHub</button>
            <button type="button" class="button secondary" @click="copy">Copy the file</button>
            <button type="button" class="button secondary" @click="startOver">Start over</button>
            <span role="status">{{ copied }}</span>
          </div>
          <details v-if="file">
            <summary>Show the file</summary>
            <pre tabindex="0">{{ file }}</pre>
          </details>
        </section>
      </form>
    </main>
  </PageFrame>
</template>
