<script setup lang="ts">
import ContentPage from '../components/common/ContentPage.vue'
import { usePageMeta } from '../composables/usePageMeta'
import { about } from '../content'

usePageMeta({ title: about.title, description: about.intro })
</script>

<template>
  <ContentPage eyebrow="About Veyro" :title="about.title" :intro="about.intro">
    <section v-for="section in about.sections" :key="section.title">
      <h2 class="text-2xl font-bold tracking-tight">{{ section.title }}</h2>
      <p class="mt-3 leading-relaxed text-stone-700">{{ section.text }}</p>
    </section>
    <RouterLink to="/shop" class="btn bg-ink text-white hover:bg-ink-soft">Shop the collection</RouterLink>
  </ContentPage>
</template>
