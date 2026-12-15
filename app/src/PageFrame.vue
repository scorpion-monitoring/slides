<script setup>
// Header and footer shared by the pages of the landing page app.
import logoDark from '../../branding/scorpion-dark.png'
import logoLight from '../../branding/scorpion-light.png'

defineProps({ title: { type: String, required: true } })
</script>

<template>
  <header class="page-header">
    <img :src="logoLight" alt="" class="light-only" />
    <img :src="logoDark" alt="" class="dark-only" />
    <div>
      <h1>{{ title }}</h1>
      <p><slot name="intro" /></p>
    </div>
    <div class="action"><slot name="action" /></div>
  </header>

  <slot />

  <footer>
    <a href="https://scorpion.bi.denbi.de/">Scorpion</a>
    <a href="https://scorpion-monitoring.github.io/knowledgebase/">Knowledge base</a>
    <a href="https://github.com/scorpion-monitoring/scorpion">Source code</a>
  </footer>
</template>
