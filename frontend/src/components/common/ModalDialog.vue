<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'

const props = defineProps<{
  open: boolean
  title: string
}>()

const emit = defineEmits<{ close: [] }>()

const dialog = ref<HTMLElement | null>(null)
const titleId = useId()
let returnFocus: HTMLElement | null = null

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
}

watch(() => props.open, async open => {
  if (import.meta.env.SSR) return
  document.documentElement.style.overflow = open ? 'hidden' : ''
  if (open) {
    returnFocus = document.activeElement as HTMLElement | null
    window.addEventListener('keydown', onKeydown)
    await nextTick()
    dialog.value?.focus()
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
    leave-active-class="transition-opacity duration-150"
    enter-from-class="opacity-0"
    leave-to-class="opacity-0"
  >
    <div v-if="open" class="fixed inset-0 z-[90] flex items-end justify-center bg-ink/50 sm:items-center sm:p-6" @click.self="emit('close')">
      <div
        ref="dialog"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        tabindex="-1"
        class="max-h-[85dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-paper p-6 shadow-2xl outline-none sm:rounded-2xl"
      >
        <div class="mb-5 flex items-start justify-between gap-4">
          <h2 :id="titleId" class="text-xl font-bold tracking-tight">{{ title }}</h2>
          <button type="button" class="-mr-2 -mt-1 rounded-full p-2 hover:bg-stone-100" @click="emit('close')">
            <span class="sr-only">Close</span>
            <X class="size-5" aria-hidden="true" />
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Transition>
</template>
