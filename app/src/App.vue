<script setup>
import { computed, ref, watch } from 'vue'
import { decks, facetLabels } from 'virtual:decks'
import logoDark from '../../branding/scorpion-dark.png'
import logoLight from '../../branding/scorpion-light.png'
import {
  FACETS,
  emptyQuery,
  facetOptions,
  labelOf,
  paramsToQuery,
  queryToParams,
  search,
} from './search.js'

const base = import.meta.env.BASE_URL
const query = ref(paramsToQuery(new URLSearchParams(location.search), decks))
const results = computed(() => search(decks, query.value, facetLabels))
const facets = computed(() => facetOptions(decks, query.value, facetLabels))
const isFiltered = computed(() => queryToParams(query.value).size > 0)

// Keep the search in the address, so that a filtered list can be shared.
watch(
  query,
  (value) => {
    const params = queryToParams(value).toString()
    history.replaceState(null, '', params ? `?${params}` : location.pathname)
  },
  { deep: true },
)

const formatDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
const tags = (deck) =>
  FACETS.filter(({ key }) => key !== 'year').flatMap(({ key, values }) =>
    values(deck).map((value) => ({ id: `${key}:${value}`, label: labelOf(facetLabels, key, value) })),
  )
</script>

<template>
  <header class="page-header">
    <img :src="logoLight" alt="" class="light-only" />
    <img :src="logoDark" alt="" class="dark-only" />
    <div>
      <h1>Slide decks</h1>
      <p>Presentations about Scorpion, the service registry and KPI tracker for research infrastructures.</p>
    </div>
  </header>

  <main>
    <form class="filters" role="search" @submit.prevent>
      <label class="search">
        Search
        <input v-model="query.text" type="search" placeholder="Title, event, author …" />
      </label>
      <fieldset v-for="facet in facets" :key="facet.key">
        <legend>{{ facet.label }}</legend>
        <label v-for="option in facet.options" :key="option.value" :class="{ empty: !option.count }">
          <input v-model="query[facet.key]" type="checkbox" :value="option.value" />
          <span>{{ option.label }}</span>
          <span class="count">{{ option.count }}</span>
        </label>
      </fieldset>
      <button v-if="isFiltered" type="button" @click="query = emptyQuery()">Clear filters</button>
    </form>

    <section aria-label="Results">
      <p role="status">{{ results.length }} of {{ decks.length }} {{ decks.length === 1 ? 'deck' : 'decks' }}</p>
      <p v-if="!results.length">No deck matches. Remove a filter or change the search text.</p>
      <ul class="cards">
        <li v-for="deck in results" :key="deck.id">
          <h2>
            <a :href="`${base}${deck.id}/`">{{ deck.title }}</a>
          </h2>
          <p>{{ deck.description }}</p>
          <ul class="tags">
            <li v-for="tag in tags(deck)" :key="tag.id">{{ tag.label }}</li>
          </ul>
          <p class="meta">
            <time :datetime="deck.date">{{ formatDate(deck.date) }}</time>
            <template v-if="deck.event"> · {{ deck.event }}</template> · {{ deck.author }}
          </p>
        </li>
      </ul>
    </section>
  </main>

  <footer>
    <a href="https://scorpion.bi.denbi.de/">Scorpion</a>
    <a href="https://scorpion-monitoring.github.io/knowledgebase/">Knowledge base</a>
    <a href="https://github.com/scorpion-monitoring/scorpion">Source code</a>
  </footer>
</template>
