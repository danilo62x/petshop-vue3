<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="fixed inset-0 z-[80] flex"
      @click.self="close"
    >
      <div
        class="absolute inset-0 bg-gray-900/50"
        :class="side === 'right' ? 'order-1' : 'order-2'"
        @click="close"
      />
      <div
        class="surface-card relative flex h-full w-full flex-col border shadow-theme-xl"
        :class="[width, side === 'right' ? 'order-2 ml-auto' : 'order-1 mr-auto']"
      >
        <header class="flex items-center justify-between border-b border-themed px-5 py-4">
          <h3 v-if="title" class="text-base font-semibold text-heading">{{ title }}</h3>
          <button
            type="button"
            aria-label="Fechar"
            class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            @click="close"
          >
            <IconBase name="x" :size="20" />
          </button>
        </header>
        <div class="flex-1 overflow-y-auto px-5 py-5"><slot /></div>
        <footer v-if="$slots.footer" class="border-t border-themed px-5 py-3"><slot name="footer" /></footer>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue'
import IconBase from './IconBase.vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title?: string
    side?: 'right' | 'left'
    width?: string
  }>(),
  { side: 'right', width: 'max-w-md' }
)

const emit = defineEmits<{ (e: 'update:modelValue', val: boolean): void }>()

function close() {
  emit('update:modelValue', false)
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.modelValue) close()
}

watch(
  () => props.modelValue,
  (open) => {
    document.body.style.overflow = open ? 'hidden' : ''
  }
)

onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => {
  document.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>
