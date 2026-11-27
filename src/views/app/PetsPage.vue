<template>
  <div>
    <PageHeader :title="t('appNav.pets')" :subtitle="t('pets.subtitle')" />

    <div class="mb-4 flex flex-wrap gap-2">
      <button
        v-for="s in (['all', 'dog', 'cat', 'other'] as (Species | 'all')[])"
        :key="s"
        type="button"
        class="rounded-full border px-4 py-1.5 text-sm font-medium transition"
        :class="speciesFilter === s ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300'"
        @click="speciesFilter = s"
      >
        {{ s === 'all' ? t('common.all') : t(`species.${s}`) }}
      </button>
    </div>

    <DataTable :columns="columns" :data="filtered" :page-size="10" />

    <Drawer v-model="drawerOpen" :title="selected?.name" width="max-w-lg">
      <div v-if="selected" class="space-y-6">
        <div class="flex items-center gap-4">
          <Avatar :src="petImage(selected.photoSeed)" :name="selected.name" size="xl" />
          <div>
            <p class="flex items-center gap-1.5 text-lg font-bold text-heading">
              <SpeciesIcon :species="selected.species" :size="18" class-name="text-brand-500" /> {{ selected.name }}
            </p>
            <p class="text-sm text-muted">{{ selected.breed }}</p>
            <p class="text-sm text-muted">{{ petAgeLabel(selected, t) }} · {{ selected.weight }} kg · {{ t(`pets.sexes.${selected.sex}`) }}</p>
          </div>
        </div>

        <div class="rounded-xl border border-themed p-4">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('pets.tutor') }}</p>
          <p class="mt-1 font-medium text-heading">{{ tutor?.name }}</p>
          <p class="text-sm text-muted">{{ tutor?.phone }}</p>
          <p class="text-sm text-muted">{{ tutor?.email }}</p>
        </div>

        <div v-if="selected.allergies.length > 0" class="rounded-xl border border-error-200 bg-error-50 p-4 dark:border-error-500/30 dark:bg-error-500/10">
          <p class="flex items-center gap-2 text-sm font-semibold text-error-600 dark:text-error-400">
            <IconBase name="alert-triangle" :size="16" /> {{ t('pets.allergiesTitle') }}
          </p>
          <div class="mt-2 flex flex-wrap gap-2">
            <Badge v-for="a in selected.allergies" :key="a" color="error">{{ a }}</Badge>
          </div>
        </div>

        <div v-if="selected.conditions.length > 0" class="rounded-xl border border-themed p-4">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('pets.conditions') }}</p>
          <div class="mt-2 flex flex-wrap gap-2">
            <Badge v-for="c in selected.conditions" :key="c" color="warning">{{ c }}</Badge>
          </div>
        </div>

        <div>
          <p class="mb-2 text-sm font-semibold text-heading">{{ t('pets.vaccines') }}</p>
          <p v-if="detailVaccines.length === 0" class="text-sm text-muted">{{ t('vaccines.empty') }}</p>
          <ul v-else class="space-y-2">
            <li
              v-for="v in detailVaccines.slice(0, 3)"
              :key="v.id"
              class="flex items-center justify-between rounded-lg border border-themed px-3 py-2 text-sm"
            >
              <span class="font-medium text-body">{{ v.name }}</span>
              <span class="text-xs text-muted">{{ formatDate(v.date, locale) }}</span>
            </li>
          </ul>
        </div>

        <RouterLink
          :to="`/app/prontuario/${selected.id}`"
          class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="clipboard" :size="16" /> {{ t('pets.openRecord', { count: detailHistory.length }) }}
        </RouterLink>
      </div>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { petImage, tutorById } from '@/data/mock'
import { petHistory, petVaccines } from '@/data/query'
import { petAgeYears, formatDate } from '@/lib/format'
import { petAgeLabel } from '@/lib/petLabels'
import type { Pet, Species } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import Drawer from '@/components/ui/Drawer.vue'
import IconBase from '@/components/ui/IconBase.vue'
import SpeciesIcon from '@/components/ps/SpeciesIcon.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('appNav.pets')))
const shop = useShopStore()

const selected = ref<Pet | null>(null)
const drawerOpen = ref(false)
const speciesFilter = ref<Species | 'all'>('all')

function openDetail(p: Pet) {
  selected.value = p
  drawerOpen.value = true
}

const filtered = computed(() =>
  speciesFilter.value === 'all' ? shop.pets : shop.pets.filter((p) => p.species === speciesFilter.value)
)

const columns = computed<ColumnDef<Pet>[]>(() => [
  {
    accessorKey: 'name',
    header: t('pets.columns.pet'),
    cell: ({ row }) => {
      const p = row.original
      return h('div', { class: 'flex items-center gap-3' }, [
        h(Avatar, { src: petImage(p.photoSeed), name: p.name, size: 'sm' }),
        h('div', [
          h('p', { class: 'flex items-center gap-1.5 font-medium text-heading' }, [
            h(SpeciesIcon, { species: p.species, size: 14, className: 'text-brand-500' }),
            ' ' + p.name,
          ]),
          h('p', { class: 'text-xs text-muted' }, p.breed),
        ]),
      ])
    },
  },
  {
    id: 'tutor',
    header: t('pets.columns.tutor'),
    accessorFn: (p: Pet) => tutorById(p.tutorId)?.name ?? '—',
  },
  {
    accessorKey: 'birthdate',
    header: t('pets.columns.age'),
    cell: ({ row }) => petAgeLabel(row.original, t),
    sortingFn: (a, b) => petAgeYears(b.original.birthdate) - petAgeYears(a.original.birthdate),
  },
  {
    accessorKey: 'weight',
    header: t('pets.columns.weight'),
    cell: ({ getValue }) => `${getValue<number>()} kg`,
  },
  {
    id: 'allergies',
    header: t('pets.columns.allergies'),
    cell: ({ row }) =>
      row.original.allergies.length > 0
        ? h(Badge, { color: 'error', icon: 'alert-triangle' }, () => String(row.original.allergies.length))
        : h('span', { class: 'text-xs text-muted' }, '—'),
  },
  {
    id: 'actions',
    header: t('pets.columns.actions'),
    cell: ({ row }) =>
      h('div', { class: 'flex items-center gap-2' }, [
        h(
          'button',
          {
            type: 'button',
            class: 'rounded-lg border border-themed px-2.5 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800',
            onClick: () => openDetail(row.original),
          },
          t('pets.view')
        ),
        h(
          RouterLink,
          {
            to: `/app/prontuario/${row.original.id}`,
            class: 'rounded-lg bg-brand-500 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-brand-600',
          },
          () => t('pets.record')
        ),
      ]),
  },
])

const detailVaccines = computed(() => (selected.value ? petVaccines(shop.vaccines, selected.value.id) : []))
const detailHistory = computed(() => (selected.value ? petHistory(shop.records, selected.value.id) : []))
const tutor = computed(() => (selected.value ? tutorById(selected.value.tutorId) : null))
</script>
