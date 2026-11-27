<template>
  <RouterLink
    :to="`/produto/${product.slug}`"
    class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md"
  >
    <div class="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
      <img
        :src="image"
        :alt="product.name"
        loading="lazy"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <div class="absolute left-3 top-3 flex flex-col gap-1.5">
        <span v-if="pct > 0" class="rounded-full bg-error-500 px-2.5 py-1 text-xs font-semibold text-white">-{{ pct }}%</span>
        <span v-if="product.isNew" class="rounded-full bg-success-500 px-2.5 py-1 text-xs font-semibold text-white">
          {{ t('common.new') }}
        </span>
        <span
          v-if="product.bestseller && !product.isNew"
          class="rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white"
        >
          {{ t('common.bestseller') }}
        </span>
      </div>
      <span class="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-brand-500 shadow-theme-sm backdrop-blur dark:bg-gray-dark/90">
        <IconBase v-if="product.species === 'all'" name="paw" :size="16" />
        <SpeciesIcon v-else :species="product.species" :size="16" />
      </span>
      <div v-if="outOfStock" class="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-gray-900/60">
        <span class="rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">{{ t('stock.out') }}</span>
      </div>
      <button
        v-else
        type="button"
        class="absolute inset-x-3 bottom-3 flex h-10 translate-y-2 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white opacity-0 shadow-theme-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
        @click="quickAdd"
      >
        <IconBase name="cart" :size="16" /> {{ t('product.addToCart') }}
      </button>
    </div>
    <div class="flex flex-1 flex-col p-4">
      <p class="text-xs font-medium uppercase tracking-wide text-muted">{{ product.brand }}</p>
      <h3 class="mt-1 line-clamp-2 text-sm font-semibold text-heading group-hover:text-brand-600">{{ product.name }}</h3>
      <div class="mt-3 flex items-end gap-2">
        <span class="text-lg font-bold text-heading">{{ formatCurrency(product.price, locale) }}</span>
        <span v-if="hasDiscount" class="text-sm text-muted line-through">
          {{ formatCurrency(product.priceOld!, locale) }}
        </span>
      </div>
    </div>
  </RouterLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Product } from '@/data/types'
import { productImage } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import { useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase.vue'
import SpeciesIcon from './SpeciesIcon.vue'

const props = defineProps<{ product: Product }>()

const { t, locale } = useI18n()
const cart = useCartStore()
const ui = useUiStore()

const image = computed(() => productImage(props.product.photoSeed, 600))
const outOfStock = computed(() => props.product.stock === 0)
const hasDiscount = computed(() => props.product.priceOld != null && props.product.priceOld > props.product.price)
const pct = computed(() =>
  hasDiscount.value ? Math.round((1 - props.product.price / props.product.priceOld!) * 100) : 0
)

function quickAdd(e: MouseEvent) {
  e.preventDefault()
  if (outOfStock.value) return
  cart.addItem(props.product, 1)
  ui.notifySuccess(t('product.added'))
}
</script>
