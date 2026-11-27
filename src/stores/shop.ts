import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  APPOINTMENTS,
  MEDICAL_RECORDS,
  ORDERS,
  PETS,
  PRODUCTS,
  SERVICES,
  TUTORS,
  VACCINES,
  petById,
  productImage,
} from '@/data/mock'
import type {
  Appointment,
  AppointmentStatus,
  CartLine,
  MedicalRecord,
  Order,
  OrderItem,
  Pet,
  Product,
  ProductCategory,
  Service,
  Species,
  Tutor,
  Vaccine,
} from '@/data/types'

/** Draft of an in-progress clinical evolution, persisted per pet. */
export interface EvolutionDraft {
  complaint: string
  exam: string
  diagnosis: string
  prescription: string
  weight: string
}

const EMPTY_DRAFT: EvolutionDraft = { complaint: '', exam: '', diagnosis: '', prescription: '', weight: '' }

/** Persisted product-list filters. */
export interface ProductFilterState {
  category: ProductCategory | 'all'
  species: Species | 'all'
  search: string
}

let seq = 9000
const nextId = () => ++seq

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export const useShopStore = defineStore(
  'ps-shop',
  () => {
    const products = ref<Product[]>(PRODUCTS)
    const services = ref<Service[]>(SERVICES)
    const pets = ref<Pet[]>(PETS)
    const tutors = ref<Tutor[]>(TUTORS)
    const orders = ref<Order[]>(ORDERS)
    const appointments = ref<Appointment[]>(APPOINTMENTS)
    const records = ref<MedicalRecord[]>(MEDICAL_RECORDS)
    const vaccines = ref<Vaccine[]>(VACCINES)

    const productFilters = ref<ProductFilterState>({ category: 'all', species: 'all', search: '' })
    /** evolution drafts keyed by petId */
    const evolutionDrafts = ref<Record<number, EvolutionDraft>>({})

    // ===== Orders =====
    function createOrder(
      items: CartLine[],
      opts: { tutorId?: number; fulfillment?: Order['fulfillment'] }
    ): Order {
      const id = nextId()
      const orderItems: OrderItem[] = items.map((i) => ({
        productId: i.productId,
        name: i.name,
        price: i.price,
        qty: i.qty,
      }))
      const total = +orderItems.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2)
      const order: Order = {
        id,
        code: `PS-${2500 + (id % 1000)}`,
        tutorId: opts.tutorId ?? 1,
        date: new Date().toISOString(),
        items: orderItems,
        total,
        status: 'paid',
        fulfillment: opts.fulfillment ?? 'delivery',
      }
      orders.value = [order, ...orders.value]
      products.value = products.value.map((p) => {
        const line = orderItems.find((i) => i.productId === p.id)
        return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p
      })
      return order
    }
    function setOrderStatus(id: number, status: Order['status']) {
      orders.value = orders.value.map((o) => (o.id === id ? { ...o, status } : o))
    }

    // ===== Appointments =====
    function bookAppointment(a: Omit<Appointment, 'id'>): Appointment {
      const id = nextId()
      const appointment: Appointment = { ...a, id }
      appointments.value = [appointment, ...appointments.value]
      return appointment
    }
    function setAppointmentStatus(id: number, status: AppointmentStatus) {
      appointments.value = appointments.value.map((a) => (a.id === id ? { ...a, status } : a))
    }
    function removeAppointment(id: number) {
      appointments.value = appointments.value.filter((a) => a.id !== id)
    }

    // ===== Prontuário =====
    function addEvolution(e: Omit<MedicalRecord, 'id' | 'date'>): MedicalRecord {
      const id = nextId()
      const record: MedicalRecord = { ...e, id, date: new Date().toISOString() }
      records.value = [record, ...records.value]
      // keep the pet's current weight in sync with the latest evolution
      if (e.weight) {
        pets.value = pets.value.map((p) => (p.id === e.petId ? { ...p, weight: e.weight } : p))
      }
      return record
    }
    function setEvolutionDraft(petId: number, draft: Partial<EvolutionDraft>) {
      const current = evolutionDrafts.value[petId] ?? EMPTY_DRAFT
      evolutionDrafts.value = { ...evolutionDrafts.value, [petId]: { ...current, ...draft } }
    }
    function clearEvolutionDraft(petId: number) {
      const next = { ...evolutionDrafts.value }
      delete next[petId]
      evolutionDrafts.value = next
    }
    function getEvolutionDraft(petId: number): EvolutionDraft {
      return evolutionDrafts.value[petId] ?? EMPTY_DRAFT
    }
    function addVaccine(v: Omit<Vaccine, 'id'>): Vaccine {
      const id = nextId()
      const vaccine: Vaccine = { ...v, id }
      vaccines.value = [vaccine, ...vaccines.value]
      return vaccine
    }

    // ===== Products & stock =====
    function addProduct(p: Omit<Product, 'id' | 'slug'> & { slug?: string }): Product {
      const id = nextId()
      const product: Product = {
        ...p,
        id,
        slug: p.slug ?? `${slugify(p.name)}-${id}`,
        photoSeed: p.photoSeed || `new-${id}`,
      }
      products.value = [product, ...products.value]
      return product
    }
    function updateProduct(id: number, patch: Partial<Product>) {
      products.value = products.value.map((p) => (p.id === id ? { ...p, ...patch } : p))
    }
    function adjustStock(id: number, delta: number) {
      products.value = products.value.map((p) =>
        p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      )
    }
    function removeProduct(id: number) {
      products.value = products.value.filter((p) => p.id !== id)
    }

    // ===== Filters =====
    function setProductFilters(patch: Partial<ProductFilterState>) {
      productFilters.value = { ...productFilters.value, ...patch }
    }

    function reset() {
      products.value = PRODUCTS
      services.value = SERVICES
      pets.value = PETS
      tutors.value = TUTORS
      orders.value = ORDERS
      appointments.value = APPOINTMENTS
      records.value = MEDICAL_RECORDS
      vaccines.value = VACCINES
      productFilters.value = { category: 'all', species: 'all', search: '' }
      evolutionDrafts.value = {}
    }

    return {
      products,
      services,
      pets,
      tutors,
      orders,
      appointments,
      records,
      vaccines,
      productFilters,
      evolutionDrafts,
      createOrder,
      setOrderStatus,
      bookAppointment,
      setAppointmentStatus,
      removeAppointment,
      addEvolution,
      setEvolutionDraft,
      clearEvolutionDraft,
      getEvolutionDraft,
      addVaccine,
      addProduct,
      updateProduct,
      adjustStock,
      removeProduct,
      setProductFilters,
      reset,
    }
  },
  {
    persist: {
      pick: [
        'products',
        'orders',
        'appointments',
        'records',
        'vaccines',
        'pets',
        'productFilters',
        'evolutionDrafts',
      ],
    },
  }
)

export { productImage, petById }
