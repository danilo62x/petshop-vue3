<template>
  <Badge :color="ORDER_COLOR[status]" dot>{{ t(`orders.statuses.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { OrderStatus } from '@/data/types'
import Badge from '@/components/ui/Badge.vue'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const ORDER_COLOR: Record<OrderStatus, Color> = {
  pending: 'warning',
  paid: 'brand',
  shipped: 'brand',
  delivered: 'success',
  cancelled: 'error',
}

defineProps<{ status: OrderStatus }>()

const { t } = useI18n()
</script>
