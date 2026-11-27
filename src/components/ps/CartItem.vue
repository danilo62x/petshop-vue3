<template>
  <div class="flex gap-4 py-4">
    <RouterLink
      :to="`/produto/${item.slug}`"
      class="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800"
    >
      <img :src="productImage(item.photoSeed, 160)" :alt="item.name" class="h-full w-full object-cover" />
    </RouterLink>
    <div class="flex min-w-0 flex-1 flex-col">
      <div class="flex items-start justify-between gap-2">
        <RouterLink :to="`/produto/${item.slug}`" class="line-clamp-2 text-sm font-semibold text-heading hover:text-brand-600">
          {{ item.name }}
        </RouterLink>
        <button
          type="button"
          :aria-label="t('common.delete')"
          class="text-gray-400 transition hover:text-error-500"
          @click="cart.removeItem(item.productId)"
        >
          <IconBase name="trash" :size="16" />
        </button>
      </div>
      <p class="mt-0.5 text-sm text-muted">{{ formatCurrency(item.price, locale) }}</p>
      <div class="mt-auto flex items-center justify-between pt-2">
        <QuantityStepper
          :value="item.qty"
          :min="1"
          :max="item.stock"
          size="sm"
          @update:value="(q) => cart.setQty(item.productId, q)"
        />
        <span class="text-sm font-bold text-heading">{{ formatCurrency(item.price * item.qty, locale) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { CartLine } from '@/data/types'
import { productImage } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import { useCartStore } from '@/stores/cart'
import QuantityStepper from '@/components/ui/QuantityStepper.vue'
import IconBase from '@/components/ui/IconBase.vue'

defineProps<{ item: CartLine }>()

const { t, locale } = useI18n()
const cart = useCartStore()
</script>
