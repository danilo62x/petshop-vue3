<template>
  <div class="surface-card flex flex-col rounded-2xl border p-6 transition hover:shadow-theme-md">
    <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
      <IconBase :name="service.icon" :size="26" />
    </span>
    <h3 class="mt-5 text-lg font-semibold text-heading">{{ service.name }}</h3>
    <p class="mt-2 flex-1 text-sm text-muted">{{ service.description }}</p>
    <div class="mt-4 flex items-center gap-4 text-sm text-muted">
      <span class="flex items-center gap-1.5">
        <IconBase name="clock" :size="15" /> {{ service.duration }} {{ t('common.minutes') }}
      </span>
      <span class="font-semibold text-brand-600 dark:text-brand-400">{{ formatCurrency(service.price, locale) }}</span>
    </div>
    <RouterLink
      :to="`/agendar?servico=${service.slug}`"
      class="mt-5 flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
    >
      <IconBase name="calendar" :size="16" /> {{ t('services.book') }}
    </RouterLink>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Service } from '@/data/types'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

defineProps<{ service: Service }>()

const { t, locale } = useI18n()
</script>
