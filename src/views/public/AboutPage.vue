<template>
  <div>
    <section class="border-b border-themed">
      <div class="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <h1 class="text-2xl font-bold text-heading sm:text-title-md">{{ t('about.title') }}</h1>
          <p class="mt-4 text-lg text-muted">{{ t('about.subtitle') }}</p>
          <p class="mt-4 text-body">{{ t('about.missionText') }}</p>
          <div class="mt-8 grid grid-cols-3 gap-6">
            <div v-for="s in stats" :key="s.label">
              <p class="text-2xl font-bold text-heading">{{ s.value }}</p>
              <p class="text-sm text-muted">{{ s.label }}</p>
            </div>
          </div>
        </div>
        <img src="https://images.unsplash.com/photo-1601758124510-52d02ddb7cbd?w=720&h=560&fit=crop&q=70&auto=format" alt="" class="aspect-[4/3] w-full rounded-3xl object-cover shadow-theme-lg" />
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 class="mb-8 text-center text-2xl font-bold text-heading">{{ t('about.valuesTitle') }}</h2>
      <div class="grid gap-6 sm:grid-cols-3">
        <div v-for="v in VALUES" :key="v.key" class="surface-card rounded-2xl border p-6">
          <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase :name="v.icon" :size="24" />
          </span>
          <h3 class="mt-4 text-lg font-semibold text-heading">{{ t(`about.${v.key}Title`) }}</h3>
          <p class="mt-2 text-sm text-muted">{{ t(`about.${v.key}Text`) }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'

const VALUES = [
  { icon: 'heart', key: 'value1' },
  { icon: 'stethoscope', key: 'value2' },
  { icon: 'shield-check', key: 'value3' },
]

const { t } = useI18n()
usePageTitle(computed(() => t('about.title')))

const stats = computed(() => [
  { value: '15+', label: t('about.statsYears') },
  { value: '12k+', label: t('about.statsPets') },
  { value: '4.9', label: t('about.statsRating') },
])
</script>
