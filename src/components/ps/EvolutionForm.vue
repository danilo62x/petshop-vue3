<template>
  <form class="space-y-4" @submit="onSubmit" @blur.capture="sync">
    <FormField
      name="complaint"
      as="textarea"
      :label="t('evolution.complaint')"
      :rows="2"
      :placeholder="t('evolution.complaintPlaceholder')"
    />
    <FormField
      name="exam"
      as="textarea"
      :label="t('evolution.exam')"
      :rows="3"
      :placeholder="t('evolution.examPlaceholder')"
    />
    <div class="grid gap-4 sm:grid-cols-[1fr_140px]">
      <FormField name="diagnosis" :label="t('evolution.diagnosis')" :placeholder="t('evolution.diagnosisPlaceholder')" />
      <FormField name="weight" type="number" step="0.1" :label="t('evolution.weight')" placeholder="0.0" />
    </div>
    <FormField
      name="prescription"
      as="textarea"
      :label="t('evolution.prescription')"
      :rows="3"
      :placeholder="t('evolution.prescriptionPlaceholder')"
    />
    <div class="flex items-center justify-between border-t border-themed pt-4">
      <p class="text-xs text-muted">{{ t('evolution.draftHint') }}</p>
      <button
        type="submit"
        class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="check" :size="16" /> {{ t('evolution.save') }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useShopStore } from '@/stores/shop'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import FormField from '@/components/ui/FormField.vue'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{ petId: number }>()

const { t } = useI18n()
const shop = useShopStore()
const ui = useUiStore()
const auth = useAuthStore()

const draft = shop.getEvolutionDraft(props.petId)

const schema = toTypedSchema(
  yup.object({
    complaint: yup.string().required(t('evolution.errors.complaint')),
    exam: yup.string(),
    diagnosis: yup.string().required(t('evolution.errors.diagnosis')),
    prescription: yup.string().required(t('evolution.errors.prescription')),
    weight: yup.string(),
  })
)

const { handleSubmit, resetForm, values } = useForm({
  validationSchema: schema,
  initialValues: {
    complaint: draft.complaint,
    exam: draft.exam,
    diagnosis: draft.diagnosis,
    prescription: draft.prescription,
    weight: draft.weight,
  },
})

// Reinitialize when switching pets.
watch(
  () => props.petId,
  (id) => {
    const d = shop.getEvolutionDraft(id)
    resetForm({
      values: {
        complaint: d.complaint,
        exam: d.exam,
        diagnosis: d.diagnosis,
        prescription: d.prescription,
        weight: d.weight,
      },
    })
  }
)

function sync() {
  shop.setEvolutionDraft(props.petId, {
    complaint: values.complaint ?? '',
    exam: values.exam ?? '',
    diagnosis: values.diagnosis ?? '',
    prescription: values.prescription ?? '',
    weight: values.weight ?? '',
  })
}

const onSubmit = handleSubmit((vals) => {
  shop.addEvolution({
    petId: props.petId,
    vet: auth.user?.name ?? 'Dr(a). Veterinário(a)',
    complaint: vals.complaint,
    exam: vals.exam ?? '',
    diagnosis: vals.diagnosis,
    prescription: vals.prescription,
    weight: Number(vals.weight) || 0,
  })
  shop.clearEvolutionDraft(props.petId)
  resetForm({ values: { complaint: '', exam: '', diagnosis: '', prescription: '', weight: '' } })
  ui.notifySuccess(t('evolution.saved'))
})
</script>
