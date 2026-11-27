import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    // ===== Public site (navbar + footer) =====
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomePage.vue'),
      meta: { layout: 'public', requiresAuth: false },
    },
    {
      path: '/loja',
      name: 'shop',
      component: () => import('@/views/public/ShopPage.vue'),
      meta: { layout: 'public', requiresAuth: false },
    },
    {
      path: '/produto/:slug',
      name: 'product',
      component: () => import('@/views/public/ProductPage.vue'),
      meta: { layout: 'public', requiresAuth: false },
    },
    {
      path: '/servicos',
      name: 'services',
      component: () => import('@/views/public/ServicesPage.vue'),
      meta: { layout: 'public', requiresAuth: false },
    },
    {
      path: '/agendar',
      name: 'booking',
      component: () => import('@/views/public/BookingPage.vue'),
      meta: { layout: 'public', requiresAuth: false },
    },
    {
      path: '/carrinho',
      name: 'cart',
      component: () => import('@/views/public/CartPage.vue'),
      meta: { layout: 'public', requiresAuth: false },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('@/views/public/AboutPage.vue'),
      meta: { layout: 'public', requiresAuth: false },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('@/views/public/ContactPage.vue'),
      meta: { layout: 'public', requiresAuth: false },
    },

    // ===== Auth (blank layout) =====
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginPage.vue'),
      meta: { layout: 'blank', requiresAuth: false },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterPage.vue'),
      meta: { layout: 'blank', requiresAuth: false },
    },

    // ===== App (guarded, sidebar layout) =====
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardPage.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/agenda',
      name: 'agenda',
      component: () => import('@/views/app/AgendaPage.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/pets',
      name: 'pets',
      component: () => import('@/views/app/PetsPage.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/prontuario/:id',
      name: 'medical-record',
      component: () => import('@/views/app/MedicalRecordPage.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/produtos',
      name: 'products',
      component: () => import('@/views/app/ProductsPage.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/pedidos',
      name: 'orders',
      component: () => import('@/views/app/OrdersPage.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsPage.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    // ===== 404 =====
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundPage.vue'),
      meta: { layout: 'blank', requiresAuth: false },
    },
  ],
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
