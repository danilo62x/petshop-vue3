<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('shop.title') }}</h1>
      <p class="mt-2 text-muted">{{ t('shop.subtitle') }}</p>
    </div>

    <FilterBar
      :search="search"
      :category="category"
      :species="species"
      :sort="sort"
      @update:search="(v) => { search = v; page = 1 }"
      @update:category="changeCategory"
      @update:species="(v) => { species = v; page = 1 }"
      @update:sort="(v) => (sort = v)"
    />

    <p class="mt-6 text-sm text-muted">{{ t('shop.resultsCount', { count: filtered.length }) }}</p>

    <EmptyState
      v-if="pageItems.length === 0"
      icon="package"
      :title="t('shop.emptyTitle')"
      :description="t('shop.emptyDesc')"
    />
    <template v-else>
      <div class="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        <ProductCard v-for="p in pageItems" :key="p.id" :product="p" />
      </div>
      <div v-if="pages > 1" class="mt-10">
        <Pagination
          :page="current"
          :page-count="pages"
          :total="filtered.length"
          :page-size="PAGE_SIZE"
          @change="(p) => (page = p)"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { usePageTitle } from '@/composables/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { filterProducts, paginate, pageCount } from '@/data/query'
import type { ProductCategory, Species } from '@/data/types'
import ProductCard from '@/components/ps/ProductCard.vue'
import FilterBar from '@/components/ps/FilterBar.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Pagination from '@/components/ui/Pagination.vue'

const PAGE_SIZE = 12

const { t } = useI18n()
usePageTitle(computed(() => t('shop.title')))
const shop = useShopStore()
const route = useRoute()
const router = useRouter()

const search = ref('')
const category = ref<ProductCategory | 'all'>((route.query.categoria as ProductCategory) || 'all')
const species = ref<Species | 'all'>('all')
const sort = ref('relevance')
const page = ref(1)

watch(
  () => route.query.categoria,
  (cat) => {
    if (cat) category.value = cat as ProductCategory
  }
)

const filtered = computed(() =>
  filterProducts(shop.products, { search: search.value, category: category.value, species: species.value, sort: sort.value as never })
)

const pages = computed(() => pageCount(filtered.value.length, PAGE_SIZE))
const current = computed(() => Math.min(page.value, pages.value))
const pageItems = computed(() => paginate(filtered.value, current.value, PAGE_SIZE))

function changeCategory(c: ProductCategory | 'all') {
  category.value = c
  page.value = 1
  if (c === 'all') router.replace({ query: {} })
  else router.replace({ query: { categoria: c } })
}
</script>
