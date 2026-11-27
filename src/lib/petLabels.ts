import type { Pet } from '@/data/types'
import { petAgeYears, petAgeMonths } from '@/lib/format'

type TFn = (key: string, named: Record<string, unknown>, plural: number) => string

/**
 * Localized pet age label. vue-i18n pluralization: pass the named `{count}`
 * interpolation and the count as the plural selector.
 */
export function petAgeLabel(pet: Pet, t: TFn): string {
  const years = petAgeYears(pet.birthdate)
  if (years >= 1) return t('pets.ageYears', { count: years }, years)
  const months = petAgeMonths(pet.birthdate)
  return t('pets.ageMonths', { count: months }, months)
}
