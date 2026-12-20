<script setup lang="ts">
import ContentPage from '../components/common/ContentPage.vue'
import { usePageMeta } from '../composables/usePageMeta'
import { privacy } from '../content'
import { site } from '../site'

usePageMeta({ title: 'Privacy policy', description: `How ${site.name} collects and uses your details.` })
</script>

<template>
  <ContentPage eyebrow="Legal" title="Privacy policy" :intro="`Last updated ${privacy.updated}.`">
    <section v-for="section in privacy.sections" :key="section.title">
      <h2 class="text-xl font-bold tracking-tight">{{ section.title }}</h2>
      <p class="mt-3 leading-relaxed text-stone-700">{{ section.text }}</p>
    </section>
    <p class="text-sm text-stone-600">
      Questions about your data? <RouterLink to="/contact" class="font-semibold underline underline-offset-4">Contact us</RouterLink>.
    </p>
  </ContentPage>
</template>
