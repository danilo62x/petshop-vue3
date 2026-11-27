<template>
  <div>
    <PageHeader :title="t('orders.title')" :subtitle="t('orders.subtitle')" />

    <DataTable :columns="columns" :data="shop.orders" :page-size="10" />

    <ModalBase
      v-model="modalOpen"
      :title="selected ? t('orders.detailTitle', { code: selected.code }) : ''"
      size="lg"
    >
      <div v-if="selected" class="space-y-5">
        <div class="grid gap-4 sm:grid-cols-3">
          <div>
            <p class="text-xs text-muted">{{ t('orders.columns.customer') }}</p>
            <p class="font-medium text-heading">{{ tutor?.name }}</p>
          </div>
          <div>
            <p class="text-xs text-muted">{{ t('orders.columns.date') }}</p>
            <p class="font-medium text-heading">{{ formatDate(selected.date, locale) }}</p>
          </div>
          <div>
            <p class="text-xs text-muted">{{ t('orders.fulfillment') }}</p>
            <p class="font-medium text-heading">{{ t(`orders.fulfillments.${selected.fulfillment}`) }}</p>
          </div>
        </div>

        <div class="flex items-center justify-between rounded-xl border border-themed p-3">
          <span class="text-sm text-muted">{{ t('orders.columns.status') }}</span>
          <OrderStatusPill :status="selected.status" />
        </div>

        <div class="overflow-hidden rounded-xl border border-themed">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-themed text-muted">
                <th class="px-4 py-2.5 font-medium">{{ t('orders.item') }}</th>
                <th class="px-4 py-2.5 text-center font-medium">{{ t('orders.qty') }}</th>
                <th class="px-4 py-2.5 text-right font-medium">{{ t('orders.unitPrice') }}</th>
                <th class="px-4 py-2.5 text-right font-medium">{{ t('orders.lineTotal') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="it in selected.items" :key="it.productId" class="border-b border-themed last:border-0">
                <td class="px-4 py-2.5 text-body">{{ it.name }}</td>
                <td class="px-4 py-2.5 text-center text-body">{{ it.qty }}</td>
                <td class="px-4 py-2.5 text-right text-body">{{ formatCurrency(it.price, locale) }}</td>
                <td class="px-4 py-2.5 text-right font-medium text-heading">{{ formatCurrency(it.price * it.qty, locale) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between border-t border-themed pt-4">
          <span class="text-base font-semibold text-heading">{{ t('orders.total') }}</span>
          <span class="text-lg font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(selected.total, locale) }}</span>
        </div>
      </div>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { tutorById } from '@/data/mock'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Order } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import OrderStatusPill from '@/components/ps/OrderStatusPill.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('orders.title')))
const shop = useShopStore()

const selected = ref<Order | null>(null)
const modalOpen = ref(false)

function openDetail(o: Order) {
  selected.value = o
  modalOpen.value = true
}

const columns = computed<ColumnDef<Order>[]>(() => [
  {
    accessorKey: 'code',
    header: t('orders.columns.code'),
    cell: ({ getValue }) => h('span', { class: 'font-medium text-heading' }, getValue<string>()),
  },
  {
    id: 'tutor',
    header: t('orders.columns.customer'),
    accessorFn: (o: Order) => tutorById(o.tutorId)?.name ?? '—',
  },
  {
    accessorKey: 'date',
    header: t('orders.columns.date'),
    cell: ({ getValue }) => formatDate(getValue<string>(), locale.value),
  },
  {
    id: 'items',
    header: t('orders.columns.items'),
    accessorFn: (o: Order) => o.items.reduce((s, i) => s + i.qty, 0),
  },
  {
    accessorKey: 'total',
    header: t('orders.columns.total'),
    cell: ({ getValue }) =>
      h('span', { class: 'font-semibold text-heading' }, formatCurrency(getValue<number>(), locale.value)),
  },
  {
    accessorKey: 'status',
    header: t('orders.columns.status'),
    cell: ({ row }) => h(OrderStatusPill, { status: row.original.status }),
  },
  {
    id: 'actions',
    header: t('orders.columns.actions'),
    cell: ({ row }) =>
      h(
        'button',
        {
          type: 'button',
          class: 'flex items-center gap-1.5 rounded-lg border border-themed px-2.5 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800',
          onClick: () => openDetail(row.original),
        },
        [h(IconBase, { name: 'eye', size: 13 }), ' ' + t('common.viewDetails')]
      ),
  },
])

const tutor = computed(() => (selected.value ? tutorById(selected.value.tutorId) : null))
</script>
