import { onMounted, onUnmounted, watch, type Ref, isRef } from 'vue'

const BASE = 'Pet Shop — Loja & Veterinária'

/** Sets the document title to "<title> · <base>" while the page is mounted. */
export function usePageTitle(title?: string | Ref<string | undefined>) {
  function apply(t?: string) {
    document.title = t ? `${t} · ${BASE}` : BASE
  }

  onMounted(() => {
    if (isRef(title)) {
      apply(title.value)
      watch(title, (v) => apply(v))
    } else {
      apply(title)
    }
  })

  onUnmounted(() => {
    document.title = BASE
  })
}
