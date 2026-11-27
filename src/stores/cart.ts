import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CartLine, Product } from '@/data/types'

const FREE_SHIPPING_THRESHOLD = 199
const FLAT_SHIPPING = 19.9

export const useCartStore = defineStore(
  'ps-cart',
  () => {
    const items = ref<CartLine[]>([])

    function addItem(product: Product, qty = 1) {
      const existing = items.value.find((i) => i.productId === product.id)
      if (existing) {
        const next = Math.min(product.stock, existing.qty + qty)
        items.value = items.value.map((i) => (i.productId === product.id ? { ...i, qty: next } : i))
      } else {
        items.value = [
          ...items.value,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            photoSeed: product.photoSeed,
            stock: product.stock,
            qty: Math.min(product.stock, qty),
          },
        ]
      }
    }
    function removeItem(productId: number) {
      items.value = items.value.filter((i) => i.productId !== productId)
    }
    function setQty(productId: number, qty: number) {
      items.value = items.value.map((i) =>
        i.productId === productId ? { ...i, qty: Math.max(1, Math.min(i.stock, qty)) } : i
      )
    }
    function increment(productId: number) {
      const item = items.value.find((i) => i.productId === productId)
      if (item) setQty(productId, item.qty + 1)
    }
    function decrement(productId: number) {
      const item = items.value.find((i) => i.productId === productId)
      if (item) setQty(productId, item.qty - 1)
    }
    function clear() {
      items.value = []
    }

    const count = computed(() => items.value.reduce((s, i) => s + i.qty, 0))
    const subtotal = computed(() => items.value.reduce((s, i) => s + i.price * i.qty, 0))
    const shipping = computed(() => {
      const sub = subtotal.value
      if (sub === 0 || sub >= FREE_SHIPPING_THRESHOLD) return 0
      return FLAT_SHIPPING
    })
    const total = computed(() => Math.max(0, subtotal.value + shipping.value))

    return { items, addItem, removeItem, setQty, increment, decrement, clear, count, subtotal, shipping, total }
  },
  { persist: { pick: ['items'] } }
)

export const FREE_SHIPPING = FREE_SHIPPING_THRESHOLD
