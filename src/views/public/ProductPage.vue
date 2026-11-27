<template>
  <div v-if="!product" class="mx-auto max-w-3xl px-4 py-16">
    <EmptyState icon="package" :title="t('product.notFound')">
      <template #action>
        <RouterLink to="/loja" class="text-sm font-medium text-brand-600">{{ t('product.backToShop') }}</RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <Breadcrumb
      :items="[
        { label: t('nav.home'), href: '/', icon: 'home' },
        { label: t('nav.shop'), href: '/loja' },
        { label: product.name },
      ]"
    />

    <div class="mt-6 grid gap-10 lg:grid-cols-2">
      <div class="overflow-hidden rounded-3xl bg-gray-100 dark:bg-gray-800">
        <img :src="productImage(product.photoSeed, 800)" :alt="product.name" class="aspect-square w-full object-cover" />
      </div>

      <div>
        <div class="flex items-center gap-2">
          <span class="text-xs font-medium uppercase tracking-wide text-muted">{{ product.brand }}</span>
          <span class="flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <IconBase v-if="product.species === 'all'" name="paw" :size="12" />
            <SpeciesIcon v-else :species="product.species" :size="12" />
            {{ product.species === 'all' ? t('species.all') : t(`species.${product.species}`) }}
          </span>
        </div>
        <h1 class="mt-2 text-2xl font-bold text-heading sm:text-3xl">{{ product.name }}</h1>
        <div class="mt-3 flex items-center gap-2 text-warning-500">
          <IconBase
            v-for="i in 5"
            :key="i"
            name="star"
            :size="16"
            :class="i <= Math.round(product.rating) ? 'text-warning-500' : 'text-gray-300 dark:text-gray-600'"
          />
          <span class="text-sm text-muted">{{ product.rating.toFixed(1) }}</span>
        </div>

        <div class="mt-5 flex items-end gap-3">
          <span class="text-3xl font-bold text-heading">{{ formatCurrency(product.price, locale) }}</span>
          <span v-if="hasDiscount" class="text-lg text-muted line-through">
            {{ formatCurrency(product.priceOld!, locale) }}
          </span>
        </div>

        <div class="mt-3"><StockBadge :product="product" /></div>

        <p class="mt-5 text-body">{{ product.description }}</p>

        <div class="mt-8 flex flex-wrap items-center gap-4">
          <QuantityStepper v-model:value="qty" :min="1" :max="Math.max(1, product.stock)" />
          <button
            type="button"
            :disabled="outOfStock"
            class="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50 sm:flex-none"
            @click="handleAdd"
          >
            <IconBase name="cart" :size="18" /> {{ outOfStock ? t('stock.out') : t('product.addToCart') }}
          </button>
          <RouterLink
            to="/carrinho"
            class="flex h-12 items-center justify-center rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {{ t('product.goToCart') }}
          </RouterLink>
        </div>

        <div class="mt-8 grid gap-3 border-t border-themed pt-6 sm:grid-cols-3">
          <div v-for="b in benefits" :key="b.text" class="flex items-center gap-2 text-sm text-muted">
            <IconBase :name="b.icon" :size="18" class="text-brand-500" /> {{ b.text }}
          </div>
        </div>
      </div>
    </div>

    <section v-if="related.length > 0" class="mt-16">
      <h2 class="mb-6 text-xl font-bold text-heading">{{ t('product.related') }}</h2>
      <div class="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        <ProductCard v-for="p in related" :key="p.id" :product="p" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { usePageTitle } from '@/composables/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { productImage } from '@/data/mock'
import { relatedProducts } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import Breadcrumb from '@/components/ui/Breadcrumb.vue'
import IconBase from '@/components/ui/IconBase.vue'
import QuantityStepper from '@/components/ui/QuantityStepper.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ProductCard from '@/components/ps/ProductCard.vue'
import StockBadge from '@/components/ps/StockBadge.vue'
import SpeciesIcon from '@/components/ps/SpeciesIcon.vue'

const { t, locale } = useI18n()
const route = useRoute()
const shop = useShopStore()
const cart = useCartStore()
const ui = useUiStore()
const qty = ref(1)

const product = computed(() => shop.products.find((p) => p.slug === route.params.slug))
usePageTitle(computed(() => product.value?.name))

const related = computed(() => (product.value ? relatedProducts(shop.products, product.value, 4) : []))
const outOfStock = computed(() => product.value?.stock === 0)
const hasDiscount = computed(
  () => product.value?.priceOld != null && product.value.priceOld > product.value.price
)

const benefits = computed(() => [
  { icon: 'package', text: t('product.benefitDelivery') },
  { icon: 'shield-check', text: t('product.benefitOriginal') },
  { icon: 'refresh-cw', text: t('product.benefitReturn') },
])

function handleAdd() {
  if (!product.value || outOfStock.value) return
  cart.addItem(product.value, qty.value)
  ui.notifySuccess(t('product.added'))
}
</script>
