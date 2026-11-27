<template>
  <div class="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center">
    <div class="flex w-20 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 py-2 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
      <span class="text-base font-bold">{{ formatTime(appointment.datetime, locale) }}</span>
    </div>

    <div class="flex min-w-0 flex-1 items-center gap-3">
      <Avatar :src="pet ? petImage(pet.photoSeed) : undefined" :name="pet?.name" size="sm" />
      <div class="min-w-0">
        <p class="flex items-center gap-1.5 truncate font-medium text-heading">
          <SpeciesIcon v-if="pet" :species="pet.species" :size="14" class-name="text-brand-500" />
          {{ pet?.name ?? '—' }}
        </p>
        <p class="truncate text-xs text-muted">{{ service?.name }}</p>
        <p class="mt-0.5 truncate text-xs text-muted">{{ tutor?.name }}</p>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <AppointmentStatusPill :status="appointment.status" />
      <RouterLink
        v-if="pet"
        :to="`/app/prontuario/${pet.id}`"
        class="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
      >
        <IconBase name="clipboard" :size="15" /> {{ t('agenda.record') }}
      </RouterLink>
      <button
        v-if="startable"
        type="button"
        class="flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="emit('start', appointment)"
      >
        <IconBase :name="appointment.status === 'in_progress' ? 'check' : 'play'" :size="14" />
        {{ appointment.status === 'in_progress' ? t('agenda.complete') : t('agenda.start') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Appointment } from '@/data/types'
import { petById, serviceById, tutorById, petImage } from '@/data/mock'
import { useShopStore } from '@/stores/shop'
import { formatTime } from '@/lib/format'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import SpeciesIcon from './SpeciesIcon.vue'
import AppointmentStatusPill from './AppointmentStatusPill.vue'

const props = defineProps<{ appointment: Appointment }>()
const emit = defineEmits<{ (e: 'start', a: Appointment): void }>()

const { t, locale } = useI18n()
const shop = useShopStore()

const pet = computed(
  () => shop.pets.find((p) => p.id === props.appointment.petId) ?? petById(props.appointment.petId)
)
const tutor = computed(() => tutorById(props.appointment.tutorId))
const service = computed(() => serviceById(props.appointment.serviceId))
const startable = computed(
  () => props.appointment.status === 'scheduled' || props.appointment.status === 'in_progress'
)
</script>
