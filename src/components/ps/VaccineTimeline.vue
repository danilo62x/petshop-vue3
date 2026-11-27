<template>
  <EmptyState
    v-if="vaccines.length === 0"
    icon="syringe"
    :title="t('vaccines.empty')"
    :description="t('vaccines.emptyDesc')"
  />
  <ol v-else class="relative space-y-5 border-l border-themed pl-6">
    <li v-for="v in vaccines" :key="v.id" class="relative">
      <span class="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white ring-4 ring-[var(--tx-card-bg)]">
        <IconBase name="syringe" :size="12" />
      </span>
      <div class="rounded-xl border border-themed p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="font-semibold text-heading">{{ v.name }}</p>
          <Badge v-if="v.nextDose" :color="isOverdue(v.nextDose) ? 'error' : 'success'" dot>
            {{ isOverdue(v.nextDose) ? t('vaccines.overdue') : t('vaccines.nextDose') }}
          </Badge>
        </div>
        <dl class="mt-2 grid grid-cols-2 gap-2 text-xs text-muted sm:grid-cols-4">
          <div>
            <dt>{{ t('vaccines.applied') }}</dt>
            <dd class="font-medium text-body">{{ formatDate(v.date, locale) }}</dd>
          </div>
          <div v-if="v.nextDose">
            <dt>{{ t('vaccines.next') }}</dt>
            <dd :class="`font-medium ${isOverdue(v.nextDose) ? 'text-error-500' : 'text-body'}`">
              {{ formatDate(v.nextDose, locale) }}
            </dd>
          </div>
          <div>
            <dt>{{ t('vaccines.vet') }}</dt>
            <dd class="font-medium text-body">{{ v.vet }}</dd>
          </div>
          <div>
            <dt>{{ t('vaccines.batch') }}</dt>
            <dd class="font-medium text-body">{{ v.batch }}</dd>
          </div>
        </dl>
      </div>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Vaccine } from '@/data/types'
import { formatDate } from '@/lib/format'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

defineProps<{ vaccines: Vaccine[] }>()

const { t, locale } = useI18n()

function isOverdue(nextDose?: string): boolean {
  if (!nextDose) return false
  return new Date(nextDose).getTime() < Date.now()
}
</script>
