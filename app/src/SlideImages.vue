<script setup>
// The slides of a shared file as images with their titles. Without an image, the title remains.
import { ref } from 'vue'

const props = defineProps({
  path: { type: String, required: true },
  titles: { type: Array, required: true },
})

const urlOf = (index) =>
  `${import.meta.env.BASE_URL}create/previews/${encodeURI(props.path.replace(/\.md$/, ''))}-${index + 1}.png`
const missing = ref(new Set())
</script>

<template>
  <ul class="slide-images">
    <li v-for="(title, index) in titles" :key="index">
      <a
        v-if="!missing.has(index)"
        :href="urlOf(index)"
        target="_blank"
        :aria-label="`${title}: open the image in a new tab`"
      >
        <img :src="urlOf(index)" alt="" width="980" height="551" loading="lazy" @error="missing.add(index)" />
      </a>
      <span>{{ title }}</span>
    </li>
  </ul>
</template>
