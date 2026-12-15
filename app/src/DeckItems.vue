<script setup>
// The slides of the draft in order: move, remove, and write the slides of this deck's own.
import { nextTick, ref, useTemplateRef } from 'vue'

const items = defineModel({ type: Array, required: true })
const props = defineProps({
  coverTitle: { type: String, required: true },
  titlesOf: { type: Function, required: true },
  problems: { type: Array, required: true },
})

const list = useTemplateRef('list')
const announcement = ref('')

const KINDS = { shared: 'Shared slide', custom: 'Own slide', placeholder: 'Placeholder' }
const nameOf = (item) =>
  ({
    shared: () => props.titlesOf(item.path)[0],
    custom: () => item.title.trim() || 'own slide',
    placeholder: () => 'placeholder',
  })[item.type]()
const problemOf = (index) => props.problems.find((problem) => problem.index === index)?.text

const focus = async (index, selector) => {
  await nextTick()
  list.value.children[index]?.querySelector(selector)?.focus()
}

function move(index, step) {
  const target = index + step
  const [item] = items.value.splice(index, 1)
  items.value.splice(target, 0, item)
  announcement.value = `Moved ${nameOf(item)} to position ${target + 1} of ${items.value.length}`
  // Moving the element drops its focus. At either end only the other button is left.
  const atEnd = step < 0 ? target === 0 : target === items.value.length - 1
  focus(target, (step < 0) !== atEnd ? '.up' : '.down')
}

function remove(index) {
  const [item] = items.value.splice(index, 1)
  announcement.value = `Removed ${nameOf(item)}`
  if (items.value.length) focus(Math.min(index, items.value.length - 1), '.remove')
  else list.value.focus()
}

/** Moves the focus to the first text field of an item. */
defineExpose({ edit: (index) => focus(index, 'input, textarea') })
</script>

<template>
  <p class="cover"><span class="kind">Cover</span> {{ coverTitle }}</p>
  <ol ref="list" class="items" tabindex="-1" aria-label="Slides in your deck">
    <li v-for="(item, index) in items" :key="item.key" :class="{ invalid: problemOf(index) }">
      <div class="item-head">
        <span class="kind">{{ KINDS[item.type] }}</span>
        <span class="item-actions">
          <button type="button" class="up" :disabled="index === 0" :aria-label="`Move ${nameOf(item)} up`" @click="move(index, -1)">↑</button>
          <button type="button" class="down" :disabled="index === items.length - 1" :aria-label="`Move ${nameOf(item)} down`" @click="move(index, 1)">↓</button>
          <button type="button" class="remove" :aria-label="`Remove ${nameOf(item)}`" @click="remove(index)">✕</button>
        </span>
      </div>

      <ul v-if="item.type === 'shared'" class="titles">
        <li v-for="(title, n) in titlesOf(item.path)" :key="n">{{ title }}</li>
      </ul>
      <template v-else-if="item.type === 'custom'">
        <label>
          Slide title
          <input v-model="item.title" type="text" :aria-invalid="Boolean(problemOf(index))" />
        </label>
        <label>
          Bullet points, one per line
          <textarea
            rows="4"
            :value="item.bullets.join('\n')"
            @input="item.bullets = $event.target.value.split('\n')"
          ></textarea>
        </label>
      </template>
      <label v-else>
        Which slide is needed here?
        <textarea v-model="item.text" rows="3" :aria-invalid="Boolean(problemOf(index))"></textarea>
      </label>
      <p v-if="problemOf(index)" class="problem">{{ problemOf(index) }}</p>
    </li>
  </ol>
  <p class="visually-hidden" role="status">{{ announcement }}</p>
</template>
