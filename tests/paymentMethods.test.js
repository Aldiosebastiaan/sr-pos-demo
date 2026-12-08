import { test } from 'node:test'
import assert from 'node:assert/strict'
import { paymentMethodLabel, validatePaymentMethod } from '../src/utils/paymentMethods.js'
import { buildReportRows } from '../src/utils/reportRows.js'

test('payment labels are consistent and legacy sales retain the previously used cash label', () => {
  assert.equal(paymentMethodLabel('cash'), 'Tunai')
  assert.equal(paymentMethodLabel('transfer'), 'Transfer')
  assert.equal(paymentMethodLabel('qris'), 'QRIS')
  assert.equal(paymentMethodLabel('kasbon'), 'KasBon')
  assert.equal(paymentMethodLabel(undefined), 'Tunai')
  assert.equal(paymentMethodLabel('invalid'), '—')
  for (const method of ['', undefined, 'credit', 'constructor'])
    assert.throws(() => validatePaymentMethod(method))
})

test('export includes payment per sale item without duplicating transaction totals or expense values', () => {
  const rows = buildReportRows(
    [
      {
        id: 'SR-1',
        date: '2026-12-03',
        paymentMethod: 'qris',
        total: 250000,
        items: [
          { name: 'Busa', qty: 2, price: 100000, total: 200000 },
          { name: 'Dakron', qty: 2, price: 25000, total: 50000 },
        ],
      },
      {
        id: 'SR-2',
        date: '2026-12-03',
        paymentMethod: 'transfer',
        items: [{ name: 'Lem', qty: 1, price: 30000, total: 30000 }],
      },
      {
        id: 'SR-OLD',
        date: '2026-12-03',
        items: [{ name: 'Barang lama', qty: 1, price: 10000, total: 10000 }],
      },
    ],
    [{ id: 'EXP-1', date: '2026-12-03', category: 'Makan', note: 'Makan siang', amount: 20000 }],
  )
  assert.equal(rows[0][7], 'Pembayaran')
  assert.deepEqual(
    rows.slice(1).map((row) => row[7]),
    ['QRIS', 'QRIS', 'Transfer', 'Tunai', ''],
  )
  assert.equal(
    rows.slice(1).reduce((sum, row) => sum + row[8], 0),
    290000,
  )
  assert.equal(
    rows.slice(1).reduce((sum, row) => sum + row[9], 0),
    20000,
  )
  assert.equal(typeof rows[1][5], 'number')
  assert.equal(typeof rows[1][6], 'number')
})

test('CSV exports sheet quantities separately from billed kg and keeps all columns aligned', () => {
  const rows = buildReportRows(
    [
      {
        id: 'SR-1',
        date: '2026-12-07',
        items: [
          {
            name: 'Busa D18 ukuran asli',
            invoiceName: 'Busa KW',
            sheetQty: 2,
            stockUnit: 'lembar',
            stockQty: 2,
            qty: 6.5,
            price: 100,
            total: 650,
          },
          { name: 'Busa D30', stockUnit: 'lembar', stockQty: 3, qty: 3, price: 100, total: 300 },
          { name: 'Dakron', stockUnit: 'kg', stockQty: 2.5, qty: 2.5, price: 100, total: 250 },
          { name: 'Data lama', qty: 1, price: 100, total: 100 },
        ],
      },
    ],
    [{ id: 'E1', date: '2026-12-07', category: 'Makan', note: 'Makan', amount: 200 }],
  )
  assert.equal(rows[0][4], 'Lembar')
  assert.equal(rows[0][5], 'Qty')
  assert.deepEqual(
    rows.slice(1).map((row) => row[4]),
    [2, 3, '', '', ''],
  )
  assert.equal(rows[1][5], 6.5)
  assert.equal(rows[1][3], 'Busa D18 ukuran asli')
  assert.ok(rows.every((row) => row.length === rows[0].length))
  assert.equal(rows[5][9], 200)
})
