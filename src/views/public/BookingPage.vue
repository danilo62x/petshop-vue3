<template>
  <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="mb-8 text-center">
      <h1 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('booking.title') }}</h1>
      <p class="mt-2 text-muted">{{ t('booking.subtitle') }}</p>
    </div>

    <!-- Step indicator -->
    <div v-if="booking.step < 3" class="mb-8 flex items-center justify-center gap-2 sm:gap-4">
      <button
        v-for="(k, i) in STEP_KEYS.slice(0, 3)"
        :key="k"
        type="button"
        class="flex items-center gap-2"
        @click="i < booking.step && booking.setStep(i)"
      >
        <span
          class="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition"
          :class="i <= booking.step ? 'bg-brand-500 text-white' : 'border border-themed text-muted'"
        >
          {{ i + 1 }}
        </span>
        <span class="hidden text-sm font-medium sm:block" :class="i <= booking.step ? 'text-heading' : 'text-muted'">
          {{ t(k) }}
        </span>
        <span v-if="i < 2" class="hidden h-px w-8 bg-gray-200 dark:bg-gray-700 sm:block" />
      </button>
    </div>

    <div class="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div class="min-w-0">
        <!-- Step 0 — service -->
        <div v-if="booking.step === 0">
          <h2 class="mb-5 text-lg font-semibold text-heading">{{ t('booking.chooseService') }}</h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <button
              v-for="s in shop.services"
              :key="s.id"
              type="button"
              class="surface-card flex items-center gap-4 rounded-2xl border p-4 text-left transition hover:border-brand-300"
              :class="booking.serviceId === s.id ? 'border-brand-500 ring-1 ring-brand-500' : ''"
              @click="booking.setService(s.id); booking.next()"
            >
              <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase :name="s.icon" :size="26" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate font-semibold text-heading">{{ s.name }}</p>
                <p class="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                  <IconBase name="clock" :size="13" /> {{ s.duration }} {{ t('common.minutes') }}
                </p>
                <p class="mt-1 text-sm font-semibold text-brand-600 dark:text-brand-400">{{ formatCurrency(s.price, locale) }}</p>
              </div>
            </button>
          </div>
        </div>

        <!-- Step 1 — pet -->
        <div v-else-if="booking.step === 1">
          <h2 class="mb-5 text-lg font-semibold text-heading">{{ t('booking.choosePet') }}</h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <button
              v-for="p in shop.pets"
              :key="p.id"
              type="button"
              class="surface-card flex items-center gap-3 rounded-2xl border p-4 text-left transition hover:border-brand-300"
              :class="booking.petId === p.id ? 'border-brand-500 ring-1 ring-brand-500' : ''"
              @click="booking.setPet(p.id); booking.next()"
            >
              <Avatar :src="petImage(p.photoSeed)" :name="p.name" size="md" />
              <div class="min-w-0">
                <p class="flex items-center gap-1.5 truncate font-semibold text-heading">
                  <SpeciesIcon :species="p.species" :size="14" class-name="text-brand-500" /> {{ p.name }}
                </p>
                <p class="truncate text-xs text-muted">{{ p.breed }} · {{ t('pets.ageYears', { count: petAgeYears(p.birthdate) }, petAgeYears(p.birthdate)) }}</p>
                <p class="truncate text-xs text-muted">{{ tutorById(p.tutorId)?.name }}</p>
              </div>
            </button>
          </div>
        </div>

        <!-- Step 2 — date & time -->
        <div v-else-if="booking.step === 2" class="grid gap-6 md:grid-cols-2">
          <div class="surface-card rounded-2xl border p-5">
            <h2 class="mb-4 text-lg font-semibold text-heading">{{ t('booking.chooseDate') }}</h2>
            <input
              type="date"
              :min="todayStr"
              :value="booking.date ?? ''"
              class="focus-ring h-11 w-full rounded-lg border border-themed bg-card-bg px-3.5 text-sm text-body surface-card"
              @change="booking.setDate(($event.target as HTMLInputElement).value)"
            />
          </div>
          <div class="surface-card rounded-2xl border p-5">
            <h2 class="mb-4 text-lg font-semibold text-heading">{{ t('booking.chooseTime') }}</h2>
            <div v-if="booking.date" class="grid grid-cols-3 gap-2">
              <button
                v-for="s in SLOTS"
                :key="s"
                type="button"
                class="rounded-lg border py-2 text-sm font-medium transition"
                :class="booking.time === s ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300'"
                @click="booking.setTime(s)"
              >
                {{ s }}
              </button>
            </div>
            <p v-else class="py-10 text-center text-sm text-muted">{{ t('booking.selectDateFirst') }}</p>
          </div>
        </div>

        <!-- Step 3 — success -->
        <div v-else-if="booking.step === 3" class="surface-card mx-auto max-w-lg rounded-2xl border p-8 text-center">
          <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-500 dark:bg-success-500/15">
            <IconBase name="check-circle" :size="32" />
          </span>
          <h2 class="mt-5 text-xl font-bold text-heading">{{ t('booking.successTitle') }}</h2>
          <p class="mt-2 text-sm text-muted">{{ t('booking.successDesc') }}</p>

          <div class="mt-6 rounded-xl border border-themed p-4 text-left text-sm">
            <SummaryRow :label="t('booking.summaryService')" :value="service?.name" />
            <SummaryRow :label="t('booking.summaryPet')" :value="pet?.name" />
            <SummaryRow :label="t('booking.summaryDate')" :value="booking.date ? formatDate(booking.date, locale) : undefined" />
            <SummaryRow :label="t('booking.summaryTime')" :value="booking.time ?? undefined" />
          </div>

          <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <RouterLink to="/loja" class="flex h-11 flex-1 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('booking.goShop') }}
            </RouterLink>
            <button
              type="button"
              class="flex h-11 flex-1 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              @click="booking.reset(); router.push('/agendar')"
            >
              {{ t('booking.bookAnother') }}
            </button>
          </div>
        </div>

        <!-- Navigation -->
        <div v-if="booking.step < 3" class="mt-8 flex items-center justify-between">
          <button
            type="button"
            :disabled="booking.step === 0"
            class="flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
            @click="booking.back"
          >
            <IconBase name="arrow-left" :size="16" /> {{ t('common.back') }}
          </button>
          <button
            v-if="booking.step === 2"
            type="button"
            :disabled="!canNext"
            class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
            @click="handleConfirm"
          >
            <IconBase name="check" :size="16" /> {{ t('booking.confirmButton') }}
          </button>
          <button
            v-else
            type="button"
            :disabled="!canNext"
            class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
            @click="booking.next"
          >
            {{ t('common.continue') }} <IconBase name="arrow-right" :size="16" />
          </button>
        </div>
      </div>

      <!-- Summary sidebar -->
      <aside v-if="booking.step < 3" class="lg:sticky lg:top-24 lg:h-fit">
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('booking.summary') }}</h3>
          <dl class="mt-4 space-y-3 text-sm">
            <SummaryRow :label="t('booking.summaryService')" :value="service?.name" />
            <SummaryRow :label="t('booking.summaryPet')" :value="pet?.name" />
            <SummaryRow :label="t('booking.summaryDate')" :value="booking.date ? formatDate(booking.date, locale) : undefined" />
            <SummaryRow :label="t('booking.summaryTime')" :value="booking.time ?? undefined" />
            <SummaryRow v-if="service" :label="t('booking.summaryDuration')" :value="`${service.duration} ${t('common.minutes')}`" />
          </dl>
          <div v-if="service" class="mt-4 flex items-center justify-between border-t border-themed pt-4">
            <span class="text-sm font-medium text-heading">{{ t('booking.summaryTotal') }}</span>
            <span class="text-lg font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(service.price, locale) }}</span>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { usePageTitle } from '@/composables/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { useBookingStore } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import { petImage, tutorById } from '@/data/mock'
import { formatCurrency, formatDate, petAgeYears } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import SpeciesIcon from '@/components/ps/SpeciesIcon.vue'
import SummaryRow from './BookingSummaryRow.vue'

const STEP_KEYS = ['booking.steps.service', 'booking.steps.pet', 'booking.steps.datetime', 'booking.steps.confirm']
const SLOTS = ['09:00', '09:40', '10:20', '11:00', '13:00', '13:40', '14:20', '15:00', '15:40', '16:20', '17:00']

const { t, locale } = useI18n()
usePageTitle(computed(() => t('booking.title')))
const route = useRoute()
const router = useRouter()
const shop = useShopStore()
const booking = useBookingStore()
const ui = useUiStore()

// Deep-link: /agendar?servico=<slug> preselects the service and skips to step 1.
onMounted(() => {
  const slug = route.query.servico as string | undefined
  if (slug) {
    const svc = shop.services.find((s) => s.slug === slug)
    if (svc && svc.id !== booking.serviceId) {
      booking.setService(svc.id)
      booking.setStep(1)
    }
  }
})

const service = computed(() => shop.services.find((s) => s.id === booking.serviceId) ?? null)
const pet = computed(() => shop.pets.find((p) => p.id === booking.petId) ?? null)

const todayStr = new Date().toISOString().slice(0, 10)

const canNext = computed(() => {
  if (booking.step === 0) return booking.serviceId != null
  if (booking.step === 1) return booking.petId != null
  if (booking.step === 2) return booking.date != null && booking.time != null
  return true
})

function handleConfirm() {
  if (!service.value || !pet.value || !booking.date || !booking.time) return
  const [h, m] = booking.time.split(':').map(Number)
  const dt = new Date(booking.date)
  dt.setHours(h, m, 0, 0)
  shop.bookAppointment({
    serviceId: service.value.id,
    petId: pet.value.id,
    tutorId: pet.value.tutorId,
    datetime: dt.toISOString(),
    duration: service.value.duration,
    price: service.value.price,
    status: 'scheduled',
    notes: '',
  })
  ui.notifySuccess(t('booking.created'))
  booking.next() // -> step 3 (success)
}
</script>
