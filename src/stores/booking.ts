import { defineStore } from 'pinia'
import { ref } from 'vue'

const INITIAL = {
  step: 0,
  serviceId: null as number | null,
  petId: null as number | null,
  date: null as string | null,
  time: null as string | null,
  notes: '',
}

export const useBookingStore = defineStore(
  'ps-booking-draft',
  () => {
    const step = ref(INITIAL.step)
    const serviceId = ref<number | null>(INITIAL.serviceId)
    const petId = ref<number | null>(INITIAL.petId)
    /** ISO date (yyyy-mm-dd) */
    const date = ref<string | null>(INITIAL.date)
    /** HH:mm */
    const time = ref<string | null>(INITIAL.time)
    const notes = ref(INITIAL.notes)

    function setStep(s: number) {
      step.value = s
    }
    function next() {
      step.value = Math.min(4, step.value + 1)
    }
    function back() {
      step.value = Math.max(0, step.value - 1)
    }
    function setService(id: number) {
      serviceId.value = id
    }
    function setPet(id: number) {
      petId.value = id
    }
    function setDate(d: string) {
      date.value = d
      time.value = null
    }
    function setTime(t: string) {
      time.value = t
    }
    function setNotes(n: string) {
      notes.value = n
    }
    function reset() {
      step.value = INITIAL.step
      serviceId.value = INITIAL.serviceId
      petId.value = INITIAL.petId
      date.value = INITIAL.date
      time.value = INITIAL.time
      notes.value = INITIAL.notes
    }

    return { step, serviceId, petId, date, time, notes, setStep, next, back, setService, setPet, setDate, setTime, setNotes, reset }
  },
  { persist: true }
)
