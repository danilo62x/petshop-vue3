<template>
  <EmptyState
    v-if="records.length === 0"
    icon="clipboard"
    :title="t('record.timeline.empty')"
    :description="t('record.timeline.emptyDesc')"
  />
  <ol v-else class="relative space-y-6 border-l border-themed pl-6">
    <li v-for="r in records" :key="r.id" class="relative">
      <span class="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white ring-4 ring-[var(--tx-card-bg)]">
        <IconBase name="clipboard" :size="12" />
      </span>
      <div class="rounded-xl border border-themed p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="text-sm font-semibold text-heading">{{ r.vet }}</p>
            <p class="text-xs text-muted">{{ formatDateTime(r.date, locale) }}</p>
          </div>
          <Badge color="brand" icon="weight">{{ r.weight }} kg</Badge>
        </div>
        <dl class="mt-3 space-y-2 text-sm">
          <div v-if="r.complaint">
            <dt class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('evolution.complaint') }}</dt>
            <dd class="text-body">{{ r.complaint }}</dd>
          </div>
          <div v-if="r.exam">
            <dt class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('evolution.exam') }}</dt>
            <dd class="text-body">{{ r.exam }}</dd>
          </div>
          <div v-if="r.diagnosis">
            <dt class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('evolution.diagnosis') }}</dt>
            <dd class="text-body">{{ r.diagnosis }}</dd>
          </div>
          <div v-if="r.prescription">
            <dt class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('evolution.prescription') }}</dt>
            <dd class="text-body">{{ r.prescription }}</dd>
          </div>
        </dl>
      </div>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { MedicalRecord } from '@/data/types'
import { formatDateTime } from '@/lib/format'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

defineProps<{ records: MedicalRecord[] }>()

const { t, locale } = useI18n()
</script>
