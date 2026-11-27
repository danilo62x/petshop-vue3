<template>
  <Badge v-if="product.stock === 0" color="error" dot>{{ t('stock.out') }}</Badge>
  <Badge v-else-if="product.stock <= product.reorderLevel" color="warning" dot>
    {{ t('stock.low', { count: product.stock }) }}
  </Badge>
  <Badge v-else color="success" dot>{{ t('stock.in', { count: product.stock }) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Product } from '@/data/types'
import Badge from '@/components/ui/Badge.vue'

defineProps<{ product: Pick<Product, 'stock' | 'reorderLevel'> }>()

const { t } = useI18n()
</script>
