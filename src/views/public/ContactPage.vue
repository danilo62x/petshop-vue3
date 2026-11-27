<template>
  <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <div class="mb-10 text-center">
      <h1 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('contact.title') }}</h1>
      <p class="mt-2 text-muted">{{ t('contact.subtitle') }}</p>
    </div>

    <div class="grid gap-8 lg:grid-cols-2">
      <div class="surface-card rounded-2xl border p-6 md:p-8">
        <h2 class="text-lg font-semibold text-heading">{{ t('contact.formTitle') }}</h2>
        <form class="mt-5 space-y-4" @submit="onSubmit">
          <FormField name="name" :label="t('contact.name')" placeholder="Marina Costa" />
          <FormField name="email" type="email" :label="t('contact.email')" placeholder="marina@email.com" />
          <FormField name="message" as="textarea" :label="t('contact.message')" :rows="5" />
          <button
            type="submit"
            class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="mail" :size="16" /> {{ t('contact.send') }}
          </button>
        </form>
      </div>

      <div class="space-y-4">
        <div class="surface-card rounded-2xl border p-6">
          <h2 class="text-lg font-semibold text-heading">{{ t('contact.infoTitle') }}</h2>
          <ul class="mt-5 space-y-4">
            <li v-for="i in INFO" :key="i.label" class="flex items-start gap-3">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase :name="i.icon" :size="18" />
              </span>
              <div>
                <p class="text-sm font-medium text-heading">{{ t(i.label) }}</p>
                <p class="text-sm text-muted">{{ t(i.value) }}</p>
              </div>
            </li>
          </ul>
        </div>
        <div class="overflow-hidden rounded-2xl border border-themed">
          <img src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&h=360&fit=crop&q=70&auto=format" alt="" class="aspect-[2/1] w-full object-cover" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import FormField from '@/components/ui/FormField.vue'
import IconBase from '@/components/ui/IconBase.vue'

const INFO = [
  { icon: 'map-pin', label: 'contact.address', value: 'contact.addressValue' },
  { icon: 'phone', label: 'contact.phone', value: 'contact.phoneValue' },
  { icon: 'mail', label: 'contact.email', value: 'contact.emailValue' },
  { icon: 'clock', label: 'contact.hours', value: 'contact.hoursValue' },
]

const { t } = useI18n()
usePageTitle(computed(() => t('contact.title')))
const ui = useUiStore()

const schema = toTypedSchema(
  yup.object({
    name: yup.string().required(t('contact.errors.name')),
    email: yup.string().email(t('contact.errors.email')).required(t('contact.errors.email')),
    message: yup.string().required(t('contact.errors.message')),
  })
)

const { handleSubmit, resetForm } = useForm({
  validationSchema: schema,
  initialValues: { name: '', email: '', message: '' },
})

const onSubmit = handleSubmit(() => {
  ui.notifySuccess(t('contact.success'))
  resetForm()
})
</script>
