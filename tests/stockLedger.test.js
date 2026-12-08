import { test } from 'node:test'
import assert from 'node:assert/strict'
import { effectScope, ref } from 'vue'
import { initializeStockLedger, applyStockChanges } from '../src/services/stockLedger.js'
import { useStockMovements } from '../src/composables/useStockMovements.js'
import { useStocktake } from '../src/composables/useStocktake.js'
import { useStockCard } from '../src/composables/useStockCard.js'

const makeState = () => ({
  products: [{ id: 1, code: 'BS-001', name: 'Busa', unit: 'lembar', wh: 20, shop: 10, transit: 0 }],
  movements: [],
  audit: [],
})
const mutations = (state) => state.stockLedger.filter((entry) => entry.type !== 'Saldo awal')

test('existing balances become one opening per product/location without replaying old transactions', () => {
  const state = makeState()
  initializeStockLedger(state, '2026-12-01T01:00:00Z')
  initializeStockLedger(state)
  assert.equal(state.stockLedger.length, 3)
  assert.deepEqual(
    state.stockLedger.map((entry) => entry.balance),
    [20, 10, 0],
  )
  assert.equal(state.stockLedger[0].date, '2026-12-01T01:00:00Z')
})

test('supplier receipt, dispatch, store receipt and adjustment reconcile all stock locations', (t) => {
  const scope = effectScope()
  t.after(() => scope.stop())
  const db = ref(makeState()),
    role = ref('Owner'),
    page = ref('Penerimaan Barang')
  initializeStockLedger(db.value)
  const messages = []
  const options = {
    db,
    role,
    page,
    notify: (m) => messages.push(m),
    confirm: () => true,
    day: () => '2026-12-02',
    inPeriod: () => true,
  }
  const flow = scope.run(() => useStockMovements(options))
  flow.movement.value = { productId: 1, packages: 1, contents: 6, kg: 19.2, supplier: 'Supplier A' }
  flow.addMovement()
  flow.processMovements()
  flow.processMovements()
  assert.equal(db.value.products[0].wh, 26)
  assert.equal(mutations(db.value).length, 1)
  const receiptRef = db.value.movements[0].ref
  assert.equal(mutations(db.value)[0].reference, receiptRef)
  page.value = 'Transfer ke toko'
  const transfer = {
    id: 'transfer-test',
    ref: 'TR-TEST',
    date: '2026-12-02',
    productId: 1,
    name: 'Busa',
    type: 'transfer',
    physical: 8,
    status: 'Draft',
  }
  db.value.movements.unshift(transfer)
  flow.processMovements()
  flow.processMovements()
  assert.deepEqual(
    [db.value.products[0].wh, db.value.products[0].transit, db.value.products[0].shop],
    [18, 8, 10],
  )
  role.value = 'Kasir'
  page.value = 'Penerimaan Barang'
  flow.processMovements()
  flow.processMovements()
  assert.deepEqual(
    [db.value.products[0].wh, db.value.products[0].transit, db.value.products[0].shop],
    [18, 0, 18],
  )
  assert.equal(mutations(db.value).filter((entry) => entry.reference === 'TR-TEST').length, 4)
  const opname = scope.run(() => useStocktake(options))
  opname.opname.value = {
    productId: 1,
    physical: 17,
    location: 'wh',
    note: 'Hasil hitung fisik toko',
  }
  opname.saveOpname()
  assert.equal(db.value.products[0].shop, 17)
  assert.equal(db.value.products[0].wh, 18)
  const correction = mutations(db.value).at(-1)
  assert.equal(correction.adjustment, -1)
  assert.equal(correction.incoming, 0)
  assert.equal(correction.outgoing, 0)
  assert.equal(correction.reference, db.value.audit[0].reference)
  assert.equal(db.value.audit[0].before, 18)
  assert.equal(correction.actor, 'Kasir')
  assert.ok(correction.date.includes('T'))
})

test('duplicate references are idempotent and invalid grouped changes never partially mutate stock', () => {
  const state = initializeStockLedger(makeState())
  const entry = {
    key: 'test',
    productId: 1,
    location: 'shop',
    delta: -2,
    type: 'Penjualan',
    reference: 'SR-TEST',
    actor: 'Kasir',
  }
  assert.equal(applyStockChanges(state, [entry]), true)
  assert.equal(applyStockChanges(state, [entry]), false)
  assert.equal(state.products[0].shop, 8)
  assert.throws(() =>
    applyStockChanges(state, [
      { ...entry, key: 'next', delta: -1 },
      { ...entry, key: 'bad', location: 'transit', delta: -1 },
    ]),
  )
  assert.equal(state.products[0].shop, 8)
  assert.equal(mutations(state).length, 1)
})

test('period summaries retain carried balances and Kasir can only inspect store stock', (t) => {
  const scope = effectScope()
  t.after(() => scope.stop())
  const db = ref(initializeStockLedger(makeState(), '2026-12-01T01:00:00Z'))
  applyStockChanges(db.value, [
    {
      key: 'sold',
      productId: 1,
      location: 'shop',
      delta: -2,
      type: 'Penjualan',
      reference: 'SR-X',
      actor: 'Kasir',
      date: '2026-12-02T01:00:00Z',
    },
  ])
  const role = ref('Owner'),
    period = ref('Hari ini'),
    from = ref('2026-12-01'),
    to = ref('2026-12-02')
  const card = scope.run(() =>
    useStockCard({ db, role, period, from, to, day: () => '2026-12-02', navigate() {} }),
  )
  assert.deepEqual(card.stockCardSummary.value, {
    opening: 10,
    incoming: 0,
    outgoing: 2,
    adjustment: 0,
    closing: 8,
  })
  period.value = 'Rentang tanggal'
  from.value = '2026-12-03'
  to.value = '2026-12-03'
  assert.equal(card.stockCardRows.value.length, 0)
  assert.equal(card.stockCardSummary.value.opening, 8)
  assert.equal(card.stockCardSummary.value.closing, 8)
  card.stockLocation.value = 'wh'
  role.value = 'Kasir'
  assert.equal(card.stockCardLocation.value, 'shop')
  assert.ok(card.stockCardRows.value.every((entry) => entry.location === 'shop'))
  from.value = '2026-12-04'
  to.value = '2026-12-03'
  assert.equal(card.stockCardSummary.value, null)
})

test('positive and negative adjustments have signed differences without duplicating incoming/outgoing', () => {
  const state = initializeStockLedger(makeState())
  applyStockChanges(state, [
    {
      key: 'adjust-plus',
      productId: 1,
      location: 'shop',
      delta: 3,
      type: 'Penyesuaian',
      reference: 'OP-PLUS',
      actor: 'Owner',
      note: 'Hitung ulang',
    },
  ])
  applyStockChanges(state, [
    {
      key: 'adjust-minus',
      productId: 1,
      location: 'shop',
      delta: -2,
      type: 'Penyesuaian',
      reference: 'OP-MINUS',
      actor: 'Owner',
      note: 'Selisih fisik',
    },
  ])
  assert.equal(state.products[0].shop, 11)
  assert.deepEqual(
    mutations(state).map((entry) => [
      entry.incoming,
      entry.outgoing,
      entry.adjustment,
      entry.balance,
    ]),
    [
      [0, 0, 3, 13],
      [0, 0, -2, 11],
    ],
  )
})

test('adding a new product creates its own opening balances and keeps prior history', () => {
  const state = initializeStockLedger(makeState())
  const oldIds = state.stockLedger.map((entry) => entry.id)
  state.products.push({ id: 2, name: 'Dakron', unit: 'kg', wh: 0, shop: 0, transit: 0 })
  initializeStockLedger(state)
  assert.equal(state.stockLedger.length, 6)
  assert.deepEqual(
    state.stockLedger.slice(0, 3).map((entry) => entry.id),
    oldIds,
  )
  assert.ok(
    state.stockLedger
      .filter((entry) => entry.productId === 2)
      .every((entry) => entry.balance === 0 && entry.unit === 'kg'),
  )
})
