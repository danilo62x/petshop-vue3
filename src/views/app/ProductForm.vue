<template>
  <form class="space-y-4" @submit="onSubmit">
    <div class="grid gap-4 sm:grid-cols-2">
      <FormField name="name" :label="t('products.fields.name')" />
      <FormField name="brand" :label="t('products.fields.brand')" />
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
      <FormField name="category" as="select" :label="t('products.fields.category')">
        <option v-for="c in CATEGORIES" :key="c" :value="c">{{ t(`categories.${c}`) }}</option>
      </FormField>
      <FormField name="species" as="select" :label="t('products.fields.species')">
        <option v-for="s in SPECIES" :key="s" :value="s">{{ s === 'all' ? t('species.all') : t(`species.${s}`) }}</option>
      </FormField>
    </div>
    <div class="grid gap-4 sm:grid-cols-3">
      <FormField name="price" type="number" step="0.01" :label="t('products.fields.price')" />
      <FormField name="stock" type="number" :label="t('products.fields.stock')" />
      <FormField name="reorderLevel" type="number" :label="t('products.fields.reorderLevel')" />
    </div>
    <FormField name="description" as="textarea" :label="t('products.fields.description')" :rows="3" />
    <div class="flex justify-end gap-2 border-t border-themed pt-4">
      <button
        type="button"
        class="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="emit('cancel')"
      >
        {{ t('common.cancel') }}
      </button>
      <button type="submit" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
        {{ t('common.save') }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useShopStore } from '@/stores/shop'
import { useUiStore } from '@/stores/ui'
import type { Product, ProductCategory, Species } from '@/data/types'
import FormField from '@/components/ui/FormField.vue'

const CATEGORIES: ProductCategory[] = ['racao', 'petiscos', 'higiene', 'brinquedos', 'acessorios', 'medicamentos']
const SPECIES: (Species | 'all')[] = ['all', 'dog', 'cat', 'other']

const props = defineProps<{ editing: Product | null }>()
const emit = defineEmits<{ (e: 'saved'): void; (e: 'cancel'): void }>()

const { t } = useI18n()
const shop = useShopStore()
const ui = useUiStore()

const schema = toTypedSchema(
  yup.object({
    name: yup.string().required(t('products.errors.name')),
    brand: yup.string().required(t('products.errors.brand')),
    category: yup.string(),
    species: yup.string(),
    price: yup.number().positive(t('products.errors.price')).required(t('products.errors.price')),
    stock: yup.number().min(0).required(t('products.errors.stock')),
    reorderLevel: yup.number().min(0),
    description: yup.string(),
  })
)

const { handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: {
    name: props.editing?.name ?? '',
    brand: props.editing?.brand ?? '',
    category: props.editing?.category ?? 'racao',
    species: props.editing?.species ?? 'all',
    price: props.editing?.price ?? 0,
    stock: props.editing?.stock ?? 0,
    reorderLevel: props.editing?.reorderLevel ?? 10,
    description: props.editing?.description ?? '',
  },
})

const onSubmit = handleSubmit((values) => {
  const payload = {
    name: values.name,
    brand: values.brand,
    price: Number(values.price),
    stock: Number(values.stock),
    reorderLevel: Number(values.reorderLevel),
    category: values.category as ProductCategory,
    species: values.species as Species | 'all',
    description: values.description ?? '',
  }
  if (props.editing) {
    shop.updateProduct(props.editing.id, payload)
    ui.notifySuccess(t('products.updated'))
  } else {
    shop.addProduct({ ...payload, rating: 4.5, photoSeed: '' })
    ui.notifySuccess(t('products.created'))
  }
  emit('saved')
})
</script>
