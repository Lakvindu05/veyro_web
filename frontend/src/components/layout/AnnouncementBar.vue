<script setup lang="ts">
import { announcements } from '../../content'
</script>

<template>
  <div class="bg-ink text-white">
    <p class="mx-auto flex h-9 max-w-7xl items-center justify-center gap-3 overflow-hidden px-4 text-[0.72rem] font-semibold tracking-wide sm:text-xs">
      <template v-for="(item, index) in announcements" :key="item">
        <span v-if="index" class="hidden text-white/40 sm:inline" aria-hidden="true">·</span>
        <span :class="{ 'hidden sm:inline': index > 1 }">{{ item }}</span>
        <span v-if="index === 0" class="text-white/40 sm:hidden" aria-hidden="true">·</span>
      </template>
    </p>
  </div>
</template>
