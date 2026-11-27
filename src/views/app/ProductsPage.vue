<template>
  <div>
    <PageHeader :title="t('products.title')" :subtitle="t('products.subtitle')">
      <template #action>
        <button
          type="button"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openNew"
        >
          <IconBase name="plus" :size="16" /> {{ t('products.new') }}
        </button>
      </template>
    </PageHeader>

    <DataTable :columns="columns" :data="shop.products" :page-size="10" />

    <ModalBase v-model="modalOpen" :title="editing ? t('products.editTitle') : t('products.newTitle')" size="lg">
      <ProductForm
        v-if="modalOpen"
        :key="editing ? editing.id : 'new'"
        :editing="editing"
        @saved="modalOpen = false"
        @cancel="modalOpen = false"
      />
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { productImage } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import type { Product, ProductCategory } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import StockBadge from '@/components/ps/StockBadge.vue'
import ProductForm from './ProductForm.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('products.title')))
const shop = useShopStore()

const modalOpen = ref(false)
const editing = ref<Product | null>(null)

function openNew() {
  editing.value = null
  modalOpen.value = true
}
function openEdit(p: Product) {
  editing.value = p
  modalOpen.value = true
}

const columns = computed<ColumnDef<Product>[]>(() => [
  {
    accessorKey: 'name',
    header: t('products.columns.product'),
    cell: ({ row }) => {
      const p = row.original
      return h('div', { class: 'flex items-center gap-3' }, [
        h('img', { src: productImage(p.photoSeed, 80), alt: '', class: 'h-10 w-10 rounded-lg object-cover' }),
        h('div', [
          h('p', { class: 'font-medium text-heading' }, p.name),
          h('p', { class: 'text-xs text-muted' }, p.brand),
        ]),
      ])
    },
  },
  {
    accessorKey: 'category',
    header: t('products.columns.category'),
    cell: ({ getValue }) => t(`categories.${getValue<ProductCategory>()}`),
  },
  {
    accessorKey: 'price',
    header: t('products.columns.price'),
    cell: ({ getValue }) => formatCurrency(getValue<number>(), locale.value),
  },
  {
    accessorKey: 'stock',
    header: t('products.columns.stock'),
    cell: ({ row }) =>
      h('div', { class: 'flex items-center gap-2' }, [
        h(
          'button',
          {
            type: 'button',
            class: 'flex h-6 w-6 items-center justify-center rounded border border-themed text-muted hover:text-heading',
            'aria-label': '-',
            onClick: () => shop.adjustStock(row.original.id, -1),
          },
          h(IconBase, { name: 'minus', size: 12 })
        ),
        h('span', { class: 'w-8 text-center font-medium text-heading' }, String(row.original.stock)),
        h(
          'button',
          {
            type: 'button',
            class: 'flex h-6 w-6 items-center justify-center rounded border border-themed text-muted hover:text-heading',
            'aria-label': '+',
            onClick: () => shop.adjustStock(row.original.id, 1),
          },
          h(IconBase, { name: 'plus', size: 12 })
        ),
      ]),
  },
  {
    id: 'status',
    header: t('products.columns.status'),
    cell: ({ row }) => h(StockBadge, { product: row.original }),
  },
  {
    id: 'actions',
    header: t('products.columns.actions'),
    cell: ({ row }) =>
      h(
        'button',
        {
          type: 'button',
          class: 'flex items-center gap-1.5 rounded-lg border border-themed px-2.5 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800',
          onClick: () => openEdit(row.original),
        },
        [h(IconBase, { name: 'edit', size: 13 }), ' ' + t('common.edit')]
      ),
  },
])
</script>
