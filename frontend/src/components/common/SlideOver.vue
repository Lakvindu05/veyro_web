<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'

const props = withDefaults(defineProps<{
  open: boolean
  title: string
  side?: 'left' | 'right'
}>(), { side: 'right' })

const emit = defineEmits<{ close: [] }>()

const panel = ref<HTMLElement | null>(null)
const titleId = useId()
let returnFocus: HTMLElement | null = null

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
}

// Lock the page behind, move focus into the panel and give it back on close
watch(() => props.open, async open => {
  if (import.meta.env.SSR) return
  document.documentElement.style.overflow = open ? 'hidden' : ''
  if (open) {
    returnFocus = document.activeElement as HTMLElement | null
    window.addEventListener('keydown', onKeydown)
    await nextTick()
    panel.value?.focus()
  }
  else {
    window.removeEventListener('keydown', onKeydown)
    returnFocus?.focus?.()
  }
})

onBeforeUnmount(() => {
  if (import.meta.env.SSR) return
  document.documentElement.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Transition
    enter-active-class="transition-opacity duration-200"
    leave-active-class="transition-opacity duration-200"
    enter-from-class="opacity-0"
    leave-to-class="opacity-0"
  >
    <div v-if="open" class="fixed inset-0 z-[70] bg-ink/40" aria-hidden="true" @click="emit('close')" />
  </Transition>

  <Transition
    enter-active-class="transition-transform duration-300 ease-out"
    leave-active-class="transition-transform duration-200 ease-in"
    :enter-from-class="side === 'right' ? 'translate-x-full' : '-translate-x-full'"
    :leave-to-class="side === 'right' ? 'translate-x-full' : '-translate-x-full'"
  >
    <div
      v-if="open"
      ref="panel"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      tabindex="-1"
      class="fixed inset-y-0 z-[80] flex w-full max-w-md flex-col bg-paper shadow-2xl outline-none"
      :class="side === 'right' ? 'right-0' : 'left-0'"
    >
      <div class="flex h-16 shrink-0 items-center justify-between border-b border-stone-200 px-5">
        <h2 :id="titleId" class="text-sm font-bold uppercase tracking-[0.18em]">{{ title }}</h2>
        <button type="button" class="-mr-2 rounded-full p-2 hover:bg-stone-100" @click="emit('close')">
          <span class="sr-only">Close</span>
          <X class="size-5" aria-hidden="true" />
        </button>
      </div>
      <div class="flex-1 overflow-y-auto">
        <slot />
      </div>
      <div v-if="$slots.footer" class="shrink-0 border-t border-stone-200 p-5">
        <slot name="footer" />
      </div>
    </div>
  </Transition>
</template>
