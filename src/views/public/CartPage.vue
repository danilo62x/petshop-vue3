<template>
  <!-- Confirmed -->
  <div v-if="confirmed" class="mx-auto max-w-lg px-4 py-16 text-center">
    <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-500 dark:bg-success-500/15">
      <IconBase name="check-circle" :size="32" />
    </span>
    <h1 class="mt-5 text-2xl font-bold text-heading">{{ t('cart.confirmedTitle') }}</h1>
    <p class="mt-2 text-muted">{{ t('cart.confirmedDesc', { code: confirmed.code }) }}</p>
    <p class="mt-1 text-lg font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(confirmed.total, locale) }}</p>
    <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
      <RouterLink to="/loja" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
        {{ t('cart.continueShopping') }}
      </RouterLink>
      <button
        type="button"
        class="flex h-11 items-center justify-center rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="router.push('/')"
      >
        {{ t('nav.home') }}
      </button>
    </div>
  </div>

  <!-- Empty -->
  <div v-else-if="cart.items.length === 0" class="mx-auto max-w-3xl px-4 py-16">
    <EmptyState icon="cart" :title="t('cart.emptyTitle')" :description="t('cart.emptyDesc')">
      <template #action>
        <RouterLink to="/loja" class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
          <IconBase name="cart" :size="16" /> {{ t('cart.startShopping') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <!-- Cart -->
  <div v-else class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="mb-8 text-2xl font-bold text-heading sm:text-3xl">{{ t('cart.title') }}</h1>

    <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div class="surface-card rounded-2xl border p-5">
        <div class="divide-y divide-themed">
          <CartItem v-for="item in cart.items" :key="item.productId" :item="item" />
        </div>
        <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
          <RouterLink to="/loja" class="flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700">
            <IconBase name="arrow-left" :size="16" /> {{ t('cart.continueShopping') }}
          </RouterLink>
          <button type="button" class="text-sm font-medium text-error-500 hover:text-error-600" @click="cart.clear">
            {{ t('cart.clear') }}
          </button>
        </div>
      </div>

      <aside class="lg:sticky lg:top-24 lg:h-fit">
        <div class="surface-card rounded-2xl border p-6">
          <h2 class="text-lg font-semibold text-heading">{{ t('cart.summary') }}</h2>
          <p v-if="remaining > 0" class="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
            {{ t('cart.freeShippingHint', { value: formatCurrency(remaining, locale) }) }}
          </p>
          <dl class="mt-4 space-y-3 text-sm">
            <div class="flex justify-between">
              <dt class="text-muted">{{ t('cart.subtotal') }}</dt>
              <dd class="font-medium text-body">{{ formatCurrency(cart.subtotal, locale) }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-muted">{{ t('cart.shipping') }}</dt>
              <dd class="font-medium text-body">
                {{ cart.shipping === 0 ? t('cart.free') : formatCurrency(cart.shipping, locale) }}
              </dd>
            </div>
            <div class="flex justify-between border-t border-themed pt-3 text-base">
              <dt class="font-semibold text-heading">{{ t('cart.total') }}</dt>
              <dd class="font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(cart.total, locale) }}</dd>
            </div>
          </dl>
          <button
            type="button"
            :disabled="placing"
            class="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
            @click="checkout"
          >
            <span v-if="placing" class="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            <template v-else>
              <IconBase name="credit-card" :size="18" /> {{ t('cart.checkout') }}
            </template>
          </button>
          <p class="mt-3 text-center text-xs text-muted">{{ t('cart.mockNote') }}</p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCartStore, FREE_SHIPPING } from '@/stores/cart'
import { useShopStore } from '@/stores/shop'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import CartItem from '@/components/ps/CartItem.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('cart.title')))
const router = useRouter()

const cart = useCartStore()
const shop = useShopStore()
const ui = useUiStore()
const auth = useAuthStore()

const placing = ref(false)
const confirmed = ref<{ code: string; total: number } | null>(null)

const remaining = computed(() => FREE_SHIPPING - cart.subtotal)

function checkout() {
  if (cart.items.length === 0) return
  placing.value = true
  setTimeout(() => {
    const order = shop.createOrder(cart.items, { tutorId: auth.user?.id ?? 1, fulfillment: 'delivery' })
    cart.clear()
    confirmed.value = { code: order.code, total: order.total }
    placing.value = false
    ui.notifySuccess(t('cart.orderPlaced'))
  }, 700)
}
</script>
