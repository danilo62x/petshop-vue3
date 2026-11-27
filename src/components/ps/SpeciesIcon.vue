<template>
  <IconBase :name="ICON[species]" :size="size" :class-name="className" />
</template>

<script setup lang="ts">
import type { Species } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

const ICON: Record<Species, string> = {
  dog: 'dog',
  cat: 'cat',
  other: 'paw',
}

withDefaults(defineProps<{ species: Species; size?: number; className?: string }>(), { size: 16 })
</script>
