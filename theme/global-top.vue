<script setup lang="ts">
import { useNav } from '@slidev/client'
import dark from '../branding/scorpion-dark.png'
import light from '../branding/scorpion-light.png'

const { currentPage, total } = useNav()
</script>

<template>
  <footer class="scorpion-footer">
    <img :src="light" alt="Powered by Scorpion" class="dark:hidden" />
    <img :src="dark" alt="Powered by Scorpion" class="hidden dark:block" />
    <span>{{ currentPage }} / {{ total }}</span>
  </footer>
</template>

<style scoped>
.scorpion-footer {
  position: absolute;
  right: 1.5rem;
  bottom: 1rem;
  left: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--sc-muted);
  font: 0.8rem var(--sc-font);
  pointer-events: none;
}

.scorpion-footer img {
  height: 2rem;
}
</style>
