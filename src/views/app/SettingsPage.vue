<template>
  <div>
    <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />
    <div class="surface-card rounded-2xl border p-6">
      <Tabs
        v-model="tab"
        :tabs="[
          { label: t('settings.tabs.profile'), icon: 'user' },
          { label: t('settings.tabs.business'), icon: 'store' },
          { label: t('settings.tabs.notifications'), icon: 'bell' },
        ]"
      >
        <!-- Profile -->
        <template #tab-0>
          <form class="max-w-xl space-y-4" @submit.prevent="saveProfile">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
              <input v-model="name" :class="inputCls" />
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
                <input v-model="email" :class="inputCls" />
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.phone') }}</label>
                <input v-model="phone" :class="inputCls" />
              </div>
            </div>
            <button type="submit" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('settings.profile.save') }}
            </button>
          </form>
        </template>

        <!-- Business -->
        <template #tab-1>
          <form class="max-w-xl space-y-4" @submit.prevent="saveBusiness">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.business.name') }}</label>
              <input v-model="business" :class="inputCls" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.business.address') }}</label>
              <input value="Av. dos Animais, 1000 — São Paulo, SP" :class="inputCls" />
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.business.openTime') }}</label>
                <input type="time" value="08:00" :class="inputCls" />
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.business.closeTime') }}</label>
                <input type="time" value="19:00" :class="inputCls" />
              </div>
            </div>
            <button type="submit" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('settings.business.save') }}
            </button>
          </form>
        </template>

        <!-- Notifications -->
        <template #tab-2>
          <div class="max-w-xl space-y-4">
            <div
              v-for="key in (['email', 'push', 'reminders', 'marketing'] as const)"
              :key="key"
              class="flex items-center justify-between rounded-xl border border-themed p-4"
            >
              <div>
                <p class="text-sm font-medium text-heading">{{ t(`settings.notifications.${key}`) }}</p>
                <p class="text-xs text-muted">{{ t(`settings.notifications.${key}Desc`) }}</p>
              </div>
              <SwitchToggle :checked="notif[key]" @update:checked="(v) => (notif[key] = v)" />
            </div>
            <button
              type="button"
              class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
              @click="ui.notifySuccess(t('settings.notifications.saved'))"
            >
              <span class="flex items-center gap-2"><IconBase name="check" :size="16" /> {{ t('common.save') }}</span>
            </button>
          </div>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('settings.title')))
const auth = useAuthStore()
const ui = useUiStore()

const inputCls = 'focus-ring h-11 w-full rounded-lg border border-themed bg-card-bg px-3.5 text-sm text-body surface-card'

const tab = ref(0)
const name = ref(auth.user?.name ?? '')
const email = ref(auth.user?.email ?? '')
const phone = ref(auth.user?.phone ?? '')
const business = ref(auth.user?.business ?? '')

const notif = reactive({ email: true, push: false, reminders: true, marketing: false })

function saveProfile() {
  auth.updateProfile({ name: name.value, email: email.value, phone: phone.value })
  ui.notifySuccess(t('settings.profile.saved'))
}
function saveBusiness() {
  auth.updateProfile({ business: business.value })
  ui.notifySuccess(t('settings.business.saved'))
}
</script>
