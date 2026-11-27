<template>
  <div class="flex items-center justify-between gap-3">
    <dt class="text-muted">{{ label }}</dt>
    <dd :class="`text-right font-medium ${value ? 'text-heading' : 'text-muted'}`">{{ value || '—' }}</dd>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string; value?: string }>()
</script>
