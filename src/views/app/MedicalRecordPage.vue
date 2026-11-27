<template>
  <EmptyState v-if="!pet" icon="paw" :title="t('record.notFound')">
    <template #action>
      <RouterLink to="/app/pets" class="text-sm font-medium text-brand-600">{{ t('common.back') }}</RouterLink>
    </template>
  </EmptyState>

  <div v-else>
    <PageHeader
      :title="t('record.title')"
      :crumbs="[
        { label: t('appNav.pets'), href: '/app/pets', icon: 'paw' },
        { label: pet.name },
      ]"
    />

    <!-- Pet header -->
    <div class="surface-card rounded-2xl border p-6">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar :src="petImage(pet.photoSeed)" :name="pet.name" size="xl" />
        <div class="flex-1">
          <h2 class="flex items-center gap-2 text-xl font-bold text-heading">
            <SpeciesIcon :species="pet.species" :size="20" class-name="text-brand-500" /> {{ pet.name }}
          </h2>
          <p class="text-sm text-muted">
            {{ pet.breed }} · {{ ageLabel }} · {{ pet.weight }} kg · {{ t(`pets.sexes.${pet.sex}`) }}
          </p>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <Badge color="gray" icon="paw">{{ t(`species.${pet.species}`) }}</Badge>
            <Badge v-for="c in pet.conditions" :key="c" color="warning">{{ c }}</Badge>
          </div>
        </div>
        <div class="flex flex-col gap-2 text-sm text-muted">
          <span class="flex items-center gap-2"><IconBase name="user" :size="15" /> {{ tutor?.name }}</span>
          <span class="flex items-center gap-2"><IconBase name="phone" :size="15" /> {{ tutor?.phone }}</span>
          <span class="flex items-center gap-2"><IconBase name="mail" :size="15" /> {{ tutor?.email }}</span>
        </div>
      </div>

      <!-- Allergy alert — ALWAYS prominently visible -->
      <div class="mt-5">
        <div
          v-if="pet.allergies.length > 0"
          class="flex flex-wrap items-center gap-2 rounded-xl border border-error-200 bg-error-50 px-4 py-3 dark:border-error-500/30 dark:bg-error-500/10"
        >
          <span class="flex items-center gap-2 text-sm font-semibold text-error-600 dark:text-error-400">
            <IconBase name="alert-triangle" :size="18" /> {{ t('record.allergyAlert') }}
          </span>
          <Badge v-for="a in pet.allergies" :key="a" color="error">{{ a }}</Badge>
        </div>
        <div
          v-else
          class="flex items-center gap-2 rounded-xl border border-success-200 bg-success-50 px-4 py-3 text-sm font-medium text-success-700 dark:border-success-500/30 dark:bg-success-500/10 dark:text-success-500"
        >
          <IconBase name="check-circle" :size="18" /> {{ t('record.noAllergies') }}
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="mt-5 surface-card rounded-2xl border p-6">
      <Tabs
        v-model="tab"
        :tabs="[
          { label: t('record.tabs.consults'), icon: 'clipboard' },
          { label: t('record.tabs.vaccines'), icon: 'syringe' },
        ]"
      >
        <template #tab-0>
          <div class="space-y-8">
            <div class="surface-card rounded-2xl border p-5">
              <h3 class="mb-4 flex items-center gap-2 text-base font-semibold text-heading">
                <IconBase name="clipboard" :size="18" class="text-brand-500" /> {{ t('evolution.newTitle') }}
              </h3>
              <EvolutionForm :pet-id="pid" />
            </div>
            <div>
              <h3 class="mb-4 text-base font-semibold text-heading">{{ t('record.timeline.title') }}</h3>
              <MedicalRecordTimeline :records="history" />
            </div>
          </div>
        </template>
        <template #tab-1>
          <div>
            <h3 class="mb-4 flex items-center gap-2 text-base font-semibold text-heading">
              <IconBase name="syringe" :size="18" class="text-brand-500" /> {{ t('vaccines.title') }}
            </h3>
            <VaccineTimeline :vaccines="petVacs" />
          </div>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { usePageTitle } from '@/composables/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { petImage, tutorById } from '@/data/mock'
import { petHistory, petVaccines } from '@/data/query'
import { petAgeYears, petAgeMonths } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import Tabs from '@/components/ui/Tabs.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import SpeciesIcon from '@/components/ps/SpeciesIcon.vue'
import EvolutionForm from '@/components/ps/EvolutionForm.vue'
import MedicalRecordTimeline from '@/components/ps/MedicalRecordTimeline.vue'
import VaccineTimeline from '@/components/ps/VaccineTimeline.vue'

const { t } = useI18n()
const route = useRoute()
const shop = useShopStore()

const pid = computed(() => Number(route.params.id))
const pet = computed(() => shop.pets.find((p) => p.id === pid.value))
usePageTitle(computed(() => pet.value?.name))

const tab = ref(0)

const history = computed(() => petHistory(shop.records, pid.value))
const petVacs = computed(() => petVaccines(shop.vaccines, pid.value))
const tutor = computed(() => (pet.value ? tutorById(pet.value.tutorId) : null))

const ageLabel = computed(() => {
  if (!pet.value) return ''
  const years = petAgeYears(pet.value.birthdate)
  return years >= 1
    ? t('pets.ageYears', { count: years }, years)
    : t('pets.ageMonths', { count: petAgeMonths(pet.value.birthdate) }, petAgeMonths(pet.value.birthdate))
})
</script>
