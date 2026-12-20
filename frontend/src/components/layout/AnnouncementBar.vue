<script setup lang="ts">
import { announcements } from '../../content'
</script>

<template>
  <div class="bg-ink text-white">
    <!-- Fixed height and one line: the sticky header's offset (-top-9) depends on it -->
    <p class="mx-auto flex h-9 max-w-7xl items-center justify-center gap-3 overflow-hidden whitespace-nowrap px-4 text-xs font-semibold tracking-wide">
      <template v-for="(item, index) in announcements" :key="item">
        <span
          v-if="index"
          class="text-white/40"
          :class="index > 1 ? 'hidden lg:inline' : 'max-[400px]:hidden'"
          aria-hidden="true"
        >·</span>
        <span :class="index > 1 ? 'hidden lg:inline' : index === 1 ? 'max-[400px]:hidden' : ''">{{ item }}</span>
      </template>
    </p>
  </div>
</template>
