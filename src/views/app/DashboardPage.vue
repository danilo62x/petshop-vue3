<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.welcome', { name: auth.user?.name ?? '' })" />

    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatsCard :title="t('dashboard.kpis.revenue')" :value="formatCurrency(m.revenue, locale)" icon="dollar" accent="success" trend="up" trend-value="9%" />
      <StatsCard :title="t('dashboard.kpis.today')" :value="m.todayAppointments" icon="calendar" accent="brand" trend="up" trend-value="4%" />
      <StatsCard :title="t('dashboard.kpis.petsAttended')" :value="m.petsAttended" icon="paw" accent="info" trend="up" trend-value="12%" />
      <StatsCard :title="t('dashboard.kpis.productsSold')" :value="m.productsSold" icon="package" accent="warning" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.salesTitle') }}</h3>
        <div class="mt-4">
          <ApexChart
            type="area"
            :height="300"
            :series="[{ name: t('dashboard.legendSales'), data: SALES_SERIES.revenue }]"
            :options="salesOptions"
          />
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.byServiceTitle') }}</h3>
        <div class="mt-4">
          <ApexChart type="donut" :height="300" :series="byService.map((x) => x.count)" :options="donutOptions" />
        </div>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <!-- Today's agenda -->
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.todayTitle') }}</h3>
          <RouterLink to="/app/agenda" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
        </div>
        <p v-if="today.length === 0" class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noToday') }}</p>
        <div v-else class="mt-4 space-y-3">
          <AppointmentRow
            v-for="a in today"
            :key="a.id"
            :appointment="a"
            @start="(ap) => shop.setAppointmentStatus(ap.id, ap.status === 'in_progress' ? 'completed' : 'in_progress')"
          />
        </div>
      </div>

      <!-- Low stock + best sellers -->
      <div class="space-y-5">
        <div class="surface-card rounded-2xl border p-5">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.lowStockTitle') }}</h3>
            <RouterLink to="/app/produtos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
          </div>
          <p v-if="low.length === 0" class="mt-4 text-sm text-muted">{{ t('dashboard.noLowStock') }}</p>
          <ul v-else class="mt-4 space-y-3">
            <li v-for="p in low" :key="p.id" class="flex items-center gap-3">
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-warning-50 text-warning-600 dark:bg-warning-500/15">
                <IconBase name="package" :size="16" />
              </span>
              <p class="min-w-0 flex-1 truncate text-sm font-medium text-heading">{{ p.name }}</p>
              <StockBadge :product="p" />
            </li>
          </ul>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.bestSellersTitle') }}</h3>
          <ul class="mt-4 space-y-3">
            <li v-for="(x, i) in top" :key="x.product.id" class="flex items-center gap-3">
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                {{ i + 1 }}
              </span>
              <p class="min-w-0 flex-1 truncate text-sm font-medium text-heading">{{ x.product.name }}</p>
              <span class="text-sm text-muted">{{ t('dashboard.unitsSold', { count: x.qty }) }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useShopStore } from '@/stores/shop'
import { SALES_SERIES } from '@/data/mock'
import { metrics, appointmentsByService, bestSellingFromOrders, lowStock, todaysAppointments } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import StatsCard from '@/components/ui/StatsCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import IconBase from '@/components/ui/IconBase.vue'
import AppointmentRow from '@/components/ps/AppointmentRow.vue'
import StockBadge from '@/components/ps/StockBadge.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('dashboard.title')))
const auth = useAuthStore()
const shop = useShopStore()

const m = computed(() => metrics(shop.orders, shop.appointments))
const byService = computed(() => appointmentsByService(shop.appointments, shop.services))
const top = computed(() => bestSellingFromOrders(shop.orders, shop.products, 5))
const today = computed(() => todaysAppointments(shop.appointments).slice(0, 5))
const low = computed(() => lowStock(shop.products).slice(0, 5))

const salesOptions: ApexOptions = {
  chart: { type: 'area' },
  xaxis: { categories: SALES_SERIES.categories },
  fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } },
  stroke: { curve: 'smooth', width: 2 },
  colors: ['#465fff'],
}

const donutOptions = computed<ApexOptions>(() => ({
  labels: byService.value.map((x) => x.service.name),
  legend: { position: 'bottom' },
  dataLabels: { enabled: true },
  plotOptions: { pie: { donut: { size: '62%' } } },
}))
</script>
