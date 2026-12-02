import { computed, ref, shallowRef, watch } from 'vue'
import { toMessage } from '@/shared/http/errors'
import type { Page } from '@/shared/domain/pagination'

/** Lista paginada con estados de carga y error, reutilizable por equipos, jugadores y usuarios. */
export function usePagedList<T>(fetcher: (page: number) => Promise<Page<T>>) {
  const items = shallowRef<T[]>([])
  const lastPage = ref(1)
  const total = ref(0)
  const page = ref(1)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const empty = computed(() => !loading.value && !error.value && items.value.length === 0)
  let ticket = 0

  async function load(): Promise<void> {
    const mine = ++ticket
    loading.value = true
    error.value = null
    try {
      const result = await fetcher(page.value)
      if (mine !== ticket) return // llegó una respuesta más nueva
      items.value = result.items
      lastPage.value = result.lastPage
      total.value = result.total
    } catch (e) {
      if (mine !== ticket) return
      error.value = toMessage(e)
    } finally {
      if (mine === ticket) loading.value = false
    }
  }

  /** Vuelve a la página 1 (al cambiar filtros) y recarga. */
  function reset(): void {
    if (page.value === 1) void load()
    else page.value = 1
  }

  watch(page, () => void load())

  return { items, lastPage, total, page, loading, error, empty, load, reset }
}
