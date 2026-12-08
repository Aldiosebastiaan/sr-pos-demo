import { computed, ref, watch } from 'vue'
import { addStockQuantities } from '../utils/salesCalculation.js'
import { stockLocations } from '../services/stockLedger.js'

const localDate = (value) =>
  value.includes('T')
    ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date(value))
    : value

export function useStockCard({ db, role, period, from, to, day, navigate }) {
  const stockProductId = ref(db.value.products[0]?.id ?? '')
  const stockLocation = ref('shop')
  watch(role, () => {
    stockLocation.value = 'shop'
  })
  const stockCardProduct = computed(() =>
    db.value.products.find((item) => item.id === Number(stockProductId.value)),
  )
  const stockCardLocation = computed(() => (role.value === 'Kasir' ? 'shop' : stockLocation.value))
  const stockCardBounds = computed(() => {
    const today = day()
    const date = new Date(today + 'T12:00:00+07:00')
    const offset = (n) => {
      date.setUTCDate(date.getUTCDate() + n)
      return localDate(date.toISOString())
    }
    if (period.value === 'Rentang tanggal') return [from.value, to.value]
    if (period.value === 'Kemarin') {
      const yesterday = offset(-1)
      return [yesterday, yesterday]
    }
    if (period.value === '7 hari terakhir') return [offset(-6), today]
    if (period.value === 'Bulan ini') return [today.slice(0, 7) + '-01', today]
    return [today, today]
  })
  const stockCardHistory = computed(() =>
    (db.value.stockLedger || []).filter(
      (entry) =>
        entry.productId === Number(stockProductId.value) &&
        entry.location === stockCardLocation.value,
    ),
  )
  const stockCardRows = computed(() => {
    const [start, end] = stockCardBounds.value
    if (start > end) return []
    return stockCardHistory.value.filter(
      (entry) => localDate(entry.date) >= start && localDate(entry.date) <= end,
    )
  })
  const stockCardSummary = computed(() => {
    const [start, end] = stockCardBounds.value
    const history = stockCardHistory.value
    const before = history.filter((entry) => localDate(entry.date) < start).at(-1)
    const known = start <= end && history.some((entry) => localDate(entry.date) <= end)
    if (!known) return null
    const opening = before?.balance ?? stockCardRows.value[0]?.before ?? 0
    const sum = (key) =>
      stockCardRows.value.reduce((total, entry) => addStockQuantities(total, entry[key]), 0)
    const incoming = sum('incoming'),
      outgoing = sum('outgoing'),
      adjustment = sum('adjustment')
    return {
      opening,
      incoming,
      outgoing,
      adjustment,
      closing: stockCardRows.value.at(-1)?.balance ?? opening,
    }
  })
  function openStockCard(product) {
    stockProductId.value = product.id
    stockLocation.value = 'shop'
    navigate('Kartu Stok')
  }
  return {
    stockProductId,
    stockLocation,
    stockCardProduct,
    stockCardLocation,
    stockCardRows,
    stockCardSummary,
    stockLocations,
    openStockCard,
  }
}
