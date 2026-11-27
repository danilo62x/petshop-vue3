<template>
  <div>
    <PageHeader :title="t('agenda.title')" :subtitle="t('agenda.subtitle')">
      <template #action>
        <div class="inline-flex rounded-lg border border-themed p-1">
          <button
            v-for="v in (['day', 'week'] as View[])"
            :key="v"
            type="button"
            class="rounded-md px-4 py-1.5 text-sm font-medium transition"
            :class="view === v ? 'bg-brand-500 text-white' : 'text-body hover:text-heading'"
            @click="view = v"
          >
            {{ t(`agenda.${v}View`) }}
          </button>
        </div>
      </template>
    </PageHeader>

    <div class="mb-6 grid grid-cols-3 gap-4">
      <div v-for="s in statCards" :key="s.label" class="surface-card rounded-xl border p-4 text-center">
        <p class="text-2xl font-bold text-heading">{{ s.value }}</p>
        <p class="text-xs text-muted">{{ s.label }}</p>
      </div>
    </div>

    <div v-if="list.length === 0" class="surface-card rounded-2xl border">
      <EmptyState icon="calendar" :title="t('agenda.empty')" :description="t('agenda.emptyDesc')" />
    </div>
    <div v-else-if="view === 'day'" class="space-y-3">
      <AppointmentRow v-for="a in list" :key="a.id" :appointment="a" @start="handleStart" />
    </div>
    <div v-else class="space-y-6">
      <div v-for="[date, items] in grouped" :key="date">
        <h3 class="mb-3 text-sm font-semibold text-heading">{{ formatDate(date, locale) }}</h3>
        <div class="space-y-3">
          <AppointmentRow v-for="a in items" :key="a.id" :appointment="a" @start="handleStart" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { useUiStore } from '@/stores/ui'
import { todaysAppointments, weekAppointments, filterAppointments } from '@/data/query'
import { formatDate } from '@/lib/format'
import type { Appointment } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppointmentRow from '@/components/ps/AppointmentRow.vue'

type View = 'day' | 'week'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('agenda.title')))
const shop = useShopStore()
const ui = useUiStore()
const view = ref<View>('day')

const list = computed(() =>
  view.value === 'day' ? todaysAppointments(shop.appointments) : weekAppointments(shop.appointments, 7)
)

const grouped = computed(() => {
  const map = new Map<string, Appointment[]>()
  list.value.forEach((a) => {
    const key = a.datetime.slice(0, 10)
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(a)
  })
  return [...map.entries()]
})

function handleStart(a: Appointment) {
  const nextStatus = a.status === 'in_progress' ? 'completed' : 'in_progress'
  shop.setAppointmentStatus(a.id, nextStatus)
  ui.notifySuccess(nextStatus === 'completed' ? t('agenda.completedToast') : t('agenda.startedToast'))
}

const statCards = computed(() => [
  { label: t('agenda.total'), value: list.value.length },
  { label: t('appointments.statuses.scheduled'), value: filterAppointments(list.value).filter((a) => a.status === 'scheduled').length },
  { label: t('appointments.statuses.completed'), value: filterAppointments(list.value).filter((a) => a.status === 'completed').length },
])
</script>
