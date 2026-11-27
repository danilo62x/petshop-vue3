<template>
  <div class="space-y-4">
    <div class="flex flex-col gap-3 sm:flex-row">
      <div class="relative flex-1">
        <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
          <IconBase name="search" :size="18" />
        </span>
        <input
          :value="search"
          :placeholder="t('shop.searchPlaceholder')"
          class="focus-ring h-11 w-full rounded-lg border border-themed bg-card-bg pl-10 pr-3 text-sm text-body surface-card placeholder:text-muted"
          @input="emit('update:search', ($event.target as HTMLInputElement).value)"
        />
      </div>
      <select
        :value="species"
        class="focus-ring h-11 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body surface-card"
        @change="emit('update:species', ($event.target as HTMLSelectElement).value as Species | 'all')"
      >
        <option v-for="s in SPECIES" :key="s" :value="s">
          {{ s === 'all' ? t('shop.allSpecies') : t(`species.${s}`) }}
        </option>
      </select>
      <select
        :value="sort"
        class="focus-ring h-11 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body surface-card"
        @change="emit('update:sort', ($event.target as HTMLSelectElement).value)"
      >
        <option value="relevance">{{ t('shop.sort.relevance') }}</option>
        <option value="price-asc">{{ t('shop.sort.priceAsc') }}</option>
        <option value="price-desc">{{ t('shop.sort.priceDesc') }}</option>
        <option value="name">{{ t('shop.sort.name') }}</option>
      </select>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="c in CATEGORIES"
        :key="c"
        type="button"
        :class="`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
          category === c ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300'
        }`"
        @click="emit('update:category', c)"
      >
        {{ c === 'all' ? t('common.all') : t(`categories.${c}`) }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { ProductCategory, Species } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

const CATEGORIES: (ProductCategory | 'all')[] = [
  'all',
  'racao',
  'petiscos',
  'higiene',
  'brinquedos',
  'acessorios',
  'medicamentos',
]

const SPECIES: (Species | 'all')[] = ['all', 'dog', 'cat', 'other']

defineProps<{
  search: string
  category: ProductCategory | 'all'
  species: Species | 'all'
  sort: string
}>()

const emit = defineEmits<{
  (e: 'update:search', v: string): void
  (e: 'update:category', v: ProductCategory | 'all'): void
  (e: 'update:species', v: Species | 'all'): void
  (e: 'update:sort', v: string): void
}>()

const { t } = useI18n()
</script>
