<template>
  <Badge :color="APPT_COLOR[status]" dot>{{ t(`appointments.statuses.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { AppointmentStatus } from '@/data/types'
import Badge from '@/components/ui/Badge.vue'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const APPT_COLOR: Record<AppointmentStatus, Color> = {
  scheduled: 'brand',
  in_progress: 'warning',
  completed: 'success',
  cancelled: 'error',
}

defineProps<{ status: AppointmentStatus }>()

const { t } = useI18n()
</script>
