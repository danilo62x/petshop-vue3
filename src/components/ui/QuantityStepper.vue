<template>
  <div class="inline-flex items-center rounded-lg border border-themed">
    <button
      type="button"
      :disabled="value <= min"
      aria-label="-"
      :class="`${dim} flex items-center justify-center text-muted transition hover:text-heading disabled:opacity-40`"
      @click="dec"
    >
      <IconBase name="minus" :size="16" />
    </button>
    <span :class="`min-w-8 text-center text-sm font-medium text-heading ${size === 'sm' ? '' : 'min-w-10'}`">
      {{ value }}
    </span>
    <button
      type="button"
      :disabled="value >= max"
      aria-label="+"
      :class="`${dim} flex items-center justify-center text-muted transition hover:text-heading disabled:opacity-40`"
      @click="inc"
    >
      <IconBase name="plus" :size="16" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import IconBase from './IconBase.vue'

const props = withDefaults(
  defineProps<{ value: number; min?: number; max?: number; size?: 'sm' | 'md' }>(),
  { min: 1, max: 99, size: 'md' }
)

const emit = defineEmits<{ (e: 'update:value', val: number): void }>()

const dim = computed(() => (props.size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'))
const dec = () => emit('update:value', Math.max(props.min, props.value - 1))
const inc = () => emit('update:value', Math.min(props.max, props.value + 1))
</script>
