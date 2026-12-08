import { test } from 'node:test'
import assert from 'node:assert/strict'
import { effectScope, ref } from 'vue'
import { useKasbon } from '../src/composables/useKasbon.js'

function setup(t) {
  const scope = effectScope()
  t.after(() => scope.stop())
  const db = ref({ kasbons: [], sales: [], expenses: [], products: [{ shop: 10 }] })
  const role = ref('Kasir'),
    page = ref('KasBon'),
    search = ref(''),
    start = ref('2026-12-04'),
    end = ref('2026-12-04')
  const messages = [],
    confirmations = []
  let accept = true
  const ctx = scope.run(() =>
    useKasbon({
      db,
      role,
      page,
      search,
      notify: (m) => messages.push(m),
      confirm: (m) => {
        confirmations.push(m)
        return accept
      },
      day: () => '2026-12-04',
      money: (n) => 'Rp ' + n,
      inPeriod: (date) => date >= start.value && date <= end.value,
    }),
  )
  function fill(values = {}) {
    Object.assign(ctx.kasbonForm.value, {
      customer: 'Pak Budi',
      date: '2026-12-04',
      amount: 500000,
      paidAmount: 100000,
      ...values,
    })
  }
  return {
    db,
    role,
    page,
    search,
    start,
    end,
    messages,
    confirmations,
    ctx,
    fill,
    rejectConfirmation: () => {
      accept = false
    },
  }
}

for (const accountRole of ['Owner', 'Kasir']) {
  test(`${accountRole} can create and update a kasbon while preserving its reference and author`, (t) => {
    const { ctx, db, role, fill } = setup(t)
    role.value = accountRole
    fill()
    assert.equal(ctx.saveKasbon(), true)
    const original = db.value.kasbons[0],
      reference = original.reference,
      id = original.id
    assert.equal(original.createdBy, accountRole)
    assert.equal(ctx.kasbonStatus(original), 'Sebagian dibayar')
    assert.deepEqual(ctx.kasbonSummary.value, { amount: 500000, paid: 100000, remaining: 400000 })
    ctx.editKasbon(original)
    ctx.kasbonForm.value.customer = 'Pak Budi Updated'
    assert.equal(original.customer, 'Pak Budi')
    ctx.saveKasbon()
    ctx.openKasbonPayments(original)
    ctx.paymentForm.value.amount = 400000
    ctx.saveKasbonPayment()
    assert.equal(db.value.kasbons.length, 1)
    assert.equal(original.reference, reference)
    assert.equal(original.id, id)
    assert.equal(original.customer, 'Pak Budi Updated')
    assert.equal(ctx.kasbonStatus(original), 'Lunas')
    assert.equal(ctx.kasbonSummary.value.remaining, 0)
    assert.equal(db.value.products[0].shop, 10)
    assert.equal(db.value.sales.length, 0)
    assert.equal(db.value.expenses.length, 0)
  })
}

test('daily periods, custom ranges and search filter the table and all summaries together', (t) => {
  const { ctx, fill, start, end, search } = setup(t)
  fill({ customer: 'Budi', amount: 100000, paidAmount: 0 })
  ctx.saveKasbon()
  fill({ date: '2026-12-03', customer: 'Sari', amount: 200000, paidAmount: 50000 })
  ctx.saveKasbon()
  assert.equal(ctx.kasbons.value.length, 1)
  assert.equal(ctx.kasbonSummary.value.remaining, 100000)
  start.value = '2026-12-03'
  assert.equal(ctx.kasbons.value.length, 2)
  assert.equal(ctx.kasbonSummary.value.remaining, 250000)
  search.value = 'sARI'
  assert.equal(ctx.kasbons.value.length, 1)
  assert.equal(ctx.kasbonSummary.value.remaining, 150000)
  search.value = ctx.kasbons.value[0].reference
  assert.equal(ctx.kasbons.value.length, 1)
  search.value = ''
  end.value = '2026-12-02'
  assert.equal(ctx.kasbons.value.length, 0)
})

test('deletion asks for a named confirmation, can be cancelled, and clears an active edit', (t) => {
  const { ctx, fill, db, confirmations, rejectConfirmation } = setup(t)
  fill()
  ctx.saveKasbon()
  const row = db.value.kasbons[0]
  ctx.editKasbon(row)
  assert.equal(ctx.deleteKasbon(row), true)
  assert.ok(confirmations[0].includes('Pak Budi'))
  assert.ok(confirmations[0].includes(row.reference))
  assert.equal(ctx.editingKasbonId.value, null)
  assert.equal(ctx.kasbonSummary.value.remaining, 0)
  fill()
  ctx.saveKasbon()
  rejectConfirmation()
  ctx.deleteKasbon(db.value.kasbons[0])
  assert.equal(db.value.kasbons.length, 1)
})

for (const [label, values] of [
  ['blank customer', { customer: '  ' }],
  ['invalid date', { date: '2026-02-30' }],
  ['zero amount', { amount: 0 }],
  ['negative amount', { amount: -1 }],
  ['NaN amount', { amount: NaN }],
  ['infinite amount', { amount: Infinity }],
  ['fractional amount', { amount: 1.5 }],
  ['negative payment', { paidAmount: -1 }],
  ['empty payment', { paidAmount: '' }],
  ['excess payment', { paidAmount: 500001 }],
  ['invalid payment', { paidAmount: NaN }],
  ['early due date', { dueDate: '2026-12-03' }],
]) {
  test(`rejects ${label} without changing stored data`, (t) => {
    const { ctx, fill, db, messages } = setup(t)
    fill(values)
    ctx.saveKasbon()
    assert.equal(db.value.kasbons.length, 0)
    assert.ok(messages.length)
  })
}

test('cancel discards edits and new records receive distinct references', (t) => {
  const { ctx, fill, db } = setup(t)
  fill()
  ctx.saveKasbon()
  fill({ customer: 'Ibu Sari' })
  ctx.saveKasbon()
  assert.notEqual(db.value.kasbons[0].reference, db.value.kasbons[1].reference)
  ctx.editKasbon(db.value.kasbons[0])
  ctx.kasbonForm.value.amount = 1
  ctx.cancelKasbonEdit()
  assert.equal(ctx.editingKasbonId.value, null)
  assert.equal(db.value.kasbons[0].amount, 500000)
  assert.equal(ctx.kasbonForm.value.date, '2026-12-04')
  assert.equal(ctx.kasbonForm.value.customer, '')
})

test('POS-linked debts show Belum lunas, accept repayments, and keep invoice fields immutable', (t) => {
  const { ctx, db } = setup(t)
  const row = {
    id: 'credit-linked',
    sourceSaleId: 'SR-TEST',
    invoiceRef: 'SR-TEST',
    reference: 'KB-TEST',
    date: '2026-12-04',
    customer: 'Budi',
    contact: '',
    amount: 100000,
    paidAmount: 0,
    dueDate: '',
    note: 'POS',
    createdAt: '2026-12-04T01:00:00Z',
    createdBy: 'Kasir',
  }
  db.value.kasbons.push(row)
  assert.equal(ctx.kasbonStatus(row), 'Belum lunas')
  ctx.editKasbon(row)
  ctx.kasbonForm.value.amount = 1
  ctx.saveKasbon()
  assert.equal(db.value.kasbons[0].amount, 100000)
  ctx.openKasbonPayments(row)
  ctx.paymentForm.value.amount = 50000
  assert.equal(ctx.saveKasbonPayment(), true)
  assert.equal(ctx.kasbonStatus(db.value.kasbons[0]), 'Sebagian dibayar')
  assert.equal(db.value.kasbons[0].sourceSaleId, 'SR-TEST')
  ctx.paymentForm.value.amount = 50000
  ctx.saveKasbonPayment()
  assert.equal(ctx.kasbonStatus(db.value.kasbons[0]), 'Lunas')
  ctx.deleteKasbon(db.value.kasbons[0])
  assert.equal(db.value.kasbons.length, 1)
  assert.equal(db.value.products[0].shop, 10)
})

test('repayment history preserves methods, dates and rejects overpayment or duplicate submit', (t) => {
  const { ctx, db, fill } = setup(t)
  fill({ paidAmount: 0 })
  ctx.saveKasbon()
  const row = db.value.kasbons[0]
  ctx.openKasbonPayments(row)
  for (const values of [
    { amount: -1 },
    { amount: 500001 },
    { amount: NaN },
    { amount: 1, method: 'kasbon' },
    { amount: 1, date: '2026-12-03' },
  ]) {
    Object.assign(ctx.paymentForm.value, { date: '2026-12-04', method: 'cash' }, values)
    ctx.saveKasbonPayment()
    assert.equal(row.paidAmount, 0)
  }
  for (const method of ['transfer', 'qris', 'cash']) {
    Object.assign(ctx.paymentForm.value, {
      date: '2026-12-04',
      amount: method === 'cash' ? 300000 : 100000,
      method,
    })
    assert.equal(ctx.saveKasbonPayment(), true)
    ctx.saveKasbonPayment()
  }
  assert.deepEqual(
    row.payments.map((p) => p.method),
    ['transfer', 'qris', 'cash'],
  )
  assert.equal(row.paidAmount, 500000)
  assert.equal(ctx.kasbonStatus(row), 'Lunas')
  assert.equal(ctx.kasbonSummary.value.remaining, 0)
  assert.equal(db.value.sales.length, 0)
  assert.equal(db.value.products[0].shop, 10)
  ctx.editKasbon(row)
  ctx.kasbonForm.value.paidAmount = 0
  ctx.saveKasbon()
  assert.equal(row.paidAmount, 500000)
})

test('legacy payments retain their opening balance after saving and reopening history', (t) => {
  const { ctx, db, fill } = setup(t)
  fill()
  ctx.saveKasbon()
  const row = db.value.kasbons[0]
  delete row.payments
  delete row.openingPaidAmount
  ctx.openKasbonPayments(row)
  assert.equal(row.openingPaidAmount, 100000)
  ctx.paymentForm.value.amount = 100000
  ctx.saveKasbonPayment()
  ctx.closeKasbonPayments()
  ctx.openKasbonPayments(row)
  assert.equal(row.openingPaidAmount, 100000)
  assert.equal(row.payments.length, 1)
  assert.equal(row.paidAmount, 200000)
  ctx.editKasbon(row)
  ctx.kasbonForm.value.amount = 100000
  ctx.saveKasbon()
  assert.equal(row.amount, 500000)
  assert.equal(JSON.parse(JSON.stringify(db.value)).kasbons[0].payments[0].amount, 100000)
})
