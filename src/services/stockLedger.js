import { addStockQuantities } from '../utils/salesCalculation.js'

export const stockLocations = { wh: 'Gudang', shop: 'Toko', transit: 'Transit' }

export function initializeStockLedger(state, timestamp = new Date().toISOString()) {
  state.stockLedger ??= []
  const openings = new Set(state.stockLedger.map((entry) => entry.key))
  for (const product of state.products) {
    for (const location of Object.keys(stockLocations)) {
      const key = `opening:${product.id}:${location}`
      if (openings.has(key)) continue
      const balance = Number(product[location] ?? 0)
      state.stockLedger.push({
        id: crypto.randomUUID(),
        key,
        productId: product.id,
        location,
        date: timestamp,
        type: 'Saldo awal',
        reference: 'SALDO-AWAL',
        incoming: 0,
        outgoing: 0,
        adjustment: 0,
        before: balance,
        balance,
        unit: product.unit,
        actor: 'Sistem',
        note: 'Saldo saat kartu stok mulai dicatat.',
      })
    }
  }
  return state
}

// Validate every leg first; transfers and grouped receipts cannot update partially.
export function applyStockChanges(state, changes) {
  if (!changes.length) return false
  initializeStockLedger(state)
  const recorded = new Set(state.stockLedger.map((entry) => entry.key))
  if (changes.every((change) => recorded.has(change.key))) return false
  if (changes.some((change) => recorded.has(change.key)))
    throw new Error('Sebagian mutasi sudah tercatat. Periksa referensi transaksi.')
  const staged = new Map()
  const keys = new Set()
  const entries = changes.map((change) => {
    const product = state.products.find((item) => item.id === change.productId)
    if (!product || !Object.hasOwn(stockLocations, change.location) || keys.has(change.key))
      throw new Error('Referensi barang atau lokasi mutasi tidak valid.')
    keys.add(change.key)
    const stockKey = `${product.id}:${change.location}`
    const before = staged.has(stockKey) ? staged.get(stockKey) : product[change.location]
    if (!Number.isFinite(before) || !Number.isFinite(change.delta))
      throw new Error('Jumlah stok dan mutasi harus angka yang valid.')
    const balance = addStockQuantities(before, change.delta)
    if (
      !Number.isFinite(before) ||
      !Number.isFinite(change.delta) ||
      !Number.isFinite(balance) ||
      balance < 0
    )
      throw new Error('Stok tidak valid atau tidak mencukupi untuk mutasi ini.')
    if (['lembar', 'pcs', 'kaleng'].includes(product.unit) && !Number.isSafeInteger(balance))
      throw new Error(`Stok ${product.unit} harus bilangan bulat.`)
    staged.set(stockKey, balance)
    const adjustment = change.type === 'Penyesuaian'
    return {
      id: crypto.randomUUID(),
      key: change.key,
      productId: product.id,
      location: change.location,
      date: change.date || new Date().toISOString(),
      type: change.type,
      reference: change.reference,
      before,
      balance,
      incoming: !adjustment && change.delta > 0 ? change.delta : 0,
      outgoing: !adjustment && change.delta < 0 ? -change.delta : 0,
      adjustment: adjustment ? change.delta : 0,
      unit: product.unit,
      actor: change.actor,
      note: change.note || '',
    }
  })
  for (const entry of entries) {
    state.products.find((product) => product.id === entry.productId)[entry.location] = entry.balance
  }
  state.stockLedger.push(...entries)
  return true
}
