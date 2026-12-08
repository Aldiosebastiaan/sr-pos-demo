import { computed, ref, toValue, watch } from 'vue'

export function usePagination(source, { pageSize = 10, resetKey = () => null } = {}) {
  const page = ref(1)
  const size = ref(pageSize)
  const total = computed(() => toValue(source).length)
  const pageCount = computed(() => Math.max(1, Math.ceil(total.value / size.value)))
  const currentPage = computed(() => Math.min(Math.max(1, page.value), pageCount.value))
  const start = computed(() => (currentPage.value - 1) * size.value)
  const rows = computed(() => toValue(source).slice(start.value, start.value + size.value))
  const pages = computed(() => {
    const first = Math.max(1, Math.min(currentPage.value - 2, pageCount.value - 4))
    return Array.from({ length: Math.min(5, pageCount.value) }, (_, i) => first + i)
  })
  function goTo(value) {
    page.value = Math.min(Math.max(1, value), pageCount.value)
  }
  watch(pageCount, () => goTo(page.value), { flush: 'sync' })
  watch(
    size,
    () => {
      page.value = 1
    },
    { flush: 'sync' },
  )
  watch(
    () => JSON.stringify(toValue(resetKey)),
    () => {
      page.value = 1
    },
    { flush: 'sync' },
  )
  return { page: currentPage, size, total, pageCount, start, rows, pages, goTo }
}
