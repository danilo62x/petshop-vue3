<template>
  <RouterLink
    :to="`/app/prontuario/${pet.id}`"
    class="surface-card group flex flex-col rounded-2xl border p-5 transition hover:shadow-theme-md"
  >
    <div class="flex items-center gap-3">
      <Avatar :src="petImage(pet.photoSeed)" :name="pet.name" size="lg" />
      <div class="min-w-0">
        <p class="flex items-center gap-1.5 font-semibold text-heading group-hover:text-brand-600">
          <SpeciesIcon :species="pet.species" :size="16" class-name="text-brand-500" /> {{ pet.name }}
        </p>
        <p class="truncate text-sm text-muted">{{ pet.breed }}</p>
      </div>
    </div>
    <dl class="mt-4 grid grid-cols-2 gap-3 text-sm">
      <div>
        <dt class="text-xs text-muted">{{ t('pets.age') }}</dt>
        <dd class="font-medium text-body">{{ petAgeLabel(pet, t) }}</dd>
      </div>
      <div>
        <dt class="text-xs text-muted">{{ t('pets.weight') }}</dt>
        <dd class="font-medium text-body">{{ pet.weight }} kg</dd>
      </div>
      <div>
        <dt class="text-xs text-muted">{{ t('pets.tutor') }}</dt>
        <dd class="truncate font-medium text-body">{{ tutor?.name ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs text-muted">{{ t('pets.sex') }}</dt>
        <dd class="font-medium text-body">{{ t(`pets.sexes.${pet.sex}`) }}</dd>
      </div>
    </dl>
    <div v-if="pet.allergies.length > 0" class="mt-4 flex flex-wrap items-center gap-1.5 border-t border-themed pt-3">
      <IconBase name="alert-triangle" :size="14" class="text-error-500" />
      <Badge v-for="a in pet.allergies" :key="a" color="error">{{ a }}</Badge>
    </div>
  </RouterLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Pet } from '@/data/types'
import { petImage, tutorById } from '@/data/mock'
import { petAgeLabel } from '@/lib/petLabels'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import SpeciesIcon from './SpeciesIcon.vue'

const props = defineProps<{ pet: Pet }>()

const { t } = useI18n()
const tutor = computed(() => tutorById(props.pet.tutorId))
</script>
