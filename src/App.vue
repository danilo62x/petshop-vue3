<template>
  <PublicLayout v-if="layout === 'public'" />
  <AppLayout v-else-if="layout === 'app'" />
  <RouterView v-else />
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useUiStore } from '@/stores/ui'
import PublicLayout from '@/components/layout/PublicLayout.vue'
import AppLayout from '@/components/layout/AppLayout.vue'

const route = useRoute()
const ui = useUiStore()

const layout = computed(() => (route.meta.layout as string) ?? 'blank')

watch(
  () => ui.darkMode,
  () => ui.applyTheme()
)

onMounted(() => {
  ui.applyTheme()
  document.title = 'Pet Shop — Loja & Veterinária'
})
</script>
