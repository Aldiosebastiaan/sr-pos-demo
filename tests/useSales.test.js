import { test } from 'node:test'
import assert from 'node:assert/strict'
import { effectScope, ref } from 'vue'
import { useSales } from '../src/composables/useSales.js'

function setup(t) {
  let prints = 0
  globalThis.document = { getElementById: () => null }
  globalThis.window = { print: () => prints++ }
  const db = ref({
    products: [
      {
        id: 1,
        name: 'Busa D16',
        variant: '200 × 200',
        unit: 'lembar',
        basis: 'kg',
        price: 42000,
        shop: 10,
      },
    ],
    sales: [],
  })
  db.value.products.push(
    { id: 2, name: 'Dakron', unit: 'kg', basis: 'kg', price: 32000, shop: 42 },
    { id: 3, name: 'Busa D30', unit: 'lembar', basis: 'lembar', price: 325000, shop: 4 },
    { id: 4, name: 'Kulit sintetis', unit: 'meter', basis: 'meter', price: 45000, shop: 10 },
  )
  const scope = effectScope()
  t.after(() => scope.stop())
  const messages = []
  const sales = scope.run(() =>
    useSales({ db, notify: (message) => messages.push(message), day: () => '2026-12-01' }),
  )
  function add(qty = 2, weight = 6.5) {
    sales.selected.value = 1
    sales.qty.value = qty
    sales.weight.value = weight
    sales.addCart()
  }
  return { db, sales, add, messages, prints: () => prints }
}

test('preview retains cart, does not save a sale or reduce stock, and follows additions and removals', async (t) => {
  const { db, sales, add, prints } = setup(t)
  add()
  await sales.prepareInvoice()
  const id = sales.invoice.value.id
  assert.equal(sales.cart.value.length, 1)
  assert.equal(db.value.sales.length, 0)
  assert.equal(db.value.products[0].shop, 10)
  assert.equal(prints(), 0)
  assert.equal(sales.invoiceSaved.value, false)
  add(1, 3)
  assert.equal(sales.invoice.value.id, id)
  assert.equal(sales.invoice.value.items.length, 2)
  assert.equal(sales.invoice.value.total, 399000)
  sales.cart.value.splice(0, 1)
  assert.equal(sales.invoice.value.total, 126000)
  sales.cart.value = []
  assert.equal(sales.invoice.value, null)
})

test('completion saves updated cart without printing and reprinting keeps the same sale and stock', async (t) => {
  const { db, sales, add, prints } = setup(t)
  add()
  await sales.prepareInvoice()
  add(1, 3)
  sales.completeSale()
  assert.equal(db.value.sales.length, 1)
  assert.equal(db.value.sales[0].items.length, 2)
  assert.equal(db.value.sales[0].total, 399000)
  assert.equal(db.value.products[0].shop, 7)
  assert.equal(sales.cart.value.length, 0)
  assert.equal(sales.invoiceSaved.value, true)
  assert.equal(prints(), 0)
  sales.completeSale()
  await sales.printInvoice()
  await sales.reprint(sales.invoice.value)
  assert.equal(prints(), 2)
  assert.equal(db.value.sales.length, 1)
  assert.equal(db.value.products[0].shop, 7)
})

test('stock is revalidated at completion and rejected cart remains available', async (t) => {
  const { db, sales, add, prints } = setup(t)
  add()
  await sales.prepareInvoice()
  db.value.products[0].shop = 1
  sales.completeSale()
  assert.equal(db.value.sales.length, 0)
  assert.equal(sales.cart.value.length, 1)
  assert.equal(prints(), 0)
})

test('draft cannot be reprinted as a saved sale', async (t) => {
  const { db, sales, add, prints } = setup(t)
  add()
  await sales.prepareInvoice()
  await sales.reprint(sales.invoice.value)
  assert.equal(db.value.sales.length, 0)
  assert.equal(sales.cart.value.length, 1)
  assert.equal(prints(), 0)
})

test('dakron deducts weighed kg, independent of the unrelated quantity input, and reprints only once', async (t) => {
  const { db, sales, prints } = setup(t)
  sales.selected.value = 2
  sales.qty.value = 999
  sales.weight.value = 5
  sales.addCart()
  assert.equal(sales.cart.value[0].stockQty, 5)
  assert.equal(sales.cart.value[0].weight, 5)
  assert.equal(sales.cart.value[0].sheetQty, null)
  assert.equal(sales.cart.value[0].qty, 5)
  assert.equal(sales.total.value, 160000)
  await sales.prepareInvoice()
  assert.equal(db.value.products[1].shop, 42)
  sales.completeSale()
  assert.equal(db.value.products[1].shop, 37)
  await sales.reprint(sales.invoice.value)
  assert.equal(db.value.products[1].shop, 37)
  assert.equal(db.value.sales.length, 1)
  assert.equal(prints(), 1)
  const ledger = db.value.stockLedger.filter((entry) => entry.type === 'Penjualan')
  assert.equal(ledger.length, 1)
  assert.equal(ledger[0].outgoing, 5)
  assert.equal(ledger[0].balance, 37)
  assert.equal(ledger[0].reference, sales.invoice.value.id)
  assert.equal(ledger[0].unit, 'kg')
})

test('busa priced by kg deducts whole sheets, while invoice quantity follows actual weight', async (t) => {
  const { db, sales, add } = setup(t)
  add(2, 6.5)
  assert.equal(sales.cart.value[0].sheetQty, 2)
  assert.equal(sales.cart.value[0].stockQty, 2)
  assert.equal(sales.cart.value[0].weight, 6.5)
  assert.equal(sales.cart.value[0].qty, 6.5)
  assert.equal(sales.total.value, 273000)
  await sales.prepareInvoice()
  sales.completeSale()
  assert.equal(db.value.products[0].shop, 8)
})

test('busa D30 uses sheets for both price and stock, without requiring a weight', async (t) => {
  const { db, sales } = setup(t)
  sales.selected.value = 3
  sales.qty.value = 2
  sales.weight.value = ''
  sales.addCart()
  assert.equal(sales.cart.value[0].qty, 2)
  assert.equal(sales.cart.value[0].weight, null)
  assert.equal(sales.total.value, 650000)
  await sales.prepareInvoice()
  sales.completeSale()
  assert.equal(db.value.products[2].shop, 2)
})

test('dakron sums reserved kg across cart lines and rejects excess stock', async (t) => {
  const { db, sales } = setup(t)
  sales.selected.value = 2
  sales.weight.value = 5
  sales.addCart()
  sales.weight.value = 38
  sales.addCart()
  assert.equal(sales.cart.value.length, 1)
  sales.weight.value = 37
  sales.addCart()
  assert.equal(sales.cart.value.length, 2)
  await sales.prepareInvoice()
  sales.completeSale()
  assert.equal(db.value.products[1].shop, 0)
})

for (const invalid of ['', 0, -1, 'abc', NaN, Infinity]) {
  test(`rejects invalid measured weight: ${String(invalid) || 'empty'}`, (t) => {
    const { sales } = setup(t)
    sales.selected.value = 2
    sales.weight.value = invalid
    sales.addCart()
    assert.equal(sales.cart.value.length, 0)
  })
}

for (const invalid of ['', 0, -1, 1.5, NaN, Infinity]) {
  test(`rejects invalid sheet quantity: ${String(invalid) || 'empty'}`, (t) => {
    const { sales, add } = setup(t)
    add(invalid, 6.5)
    assert.equal(sales.cart.value.length, 0)
  })
}

test('decimal kg can exhaust stock without floating point leftovers', async (t) => {
  const { db, sales } = setup(t)
  db.value.products[1].shop = 0.3
  sales.selected.value = 2
  sales.weight.value = 0.1
  sales.addCart()
  sales.weight.value = 0.2
  sales.addCart()
  assert.equal(sales.cart.value.length, 2)
  await sales.prepareInvoice()
  sales.completeSale()
  assert.equal(db.value.products[1].shop, 0)
})

test('kg stock is checked again before saving, with no partial stock deductions', async (t) => {
  const { db, sales, add, prints } = setup(t)
  add(2, 6.5)
  sales.selected.value = 2
  sales.weight.value = 5
  sales.addCart()
  await sales.prepareInvoice()
  db.value.products[1].shop = 4
  sales.completeSale()
  assert.equal(db.value.products[0].shop, 10)
  assert.equal(db.value.products[1].shop, 4)
  assert.equal(db.value.sales.length, 0)
  assert.equal(sales.cart.value.length, 2)
  assert.equal(prints(), 0)
})

test('changed product units and inconsistent cart calculations cannot be saved', async (t) => {
  const { db, sales, add, prints } = setup(t)
  add()
  await sales.prepareInvoice()
  db.value.products[0].unit = 'kg'
  sales.completeSale()
  assert.equal(db.value.sales.length, 0)
  db.value.products[0].unit = 'lembar'
  sales.cart.value[0].stockQty = 1.5
  sales.completeSale()
  assert.equal(db.value.sales.length, 0)
  assert.equal(db.value.products[0].shop, 10)
  assert.equal(prints(), 0)
})

test('non-weighed decimal stock still follows its own unit', async (t) => {
  const { db, sales } = setup(t)
  sales.selected.value = 4
  sales.qty.value = 1.5
  sales.addCart()
  assert.equal(sales.cart.value[0].qty, 1.5)
  assert.equal(sales.total.value, 67500)
  await sales.prepareInvoice()
  sales.completeSale()
  assert.equal(db.value.products[3].shop, 8.5)
})

for (const invalidPrice of [-1, NaN, Infinity]) {
  test(`rejects invalid master price: ${invalidPrice}`, (t) => {
    const { db, sales, add } = setup(t)
    db.value.products[0].price = invalidPrice
    add()
    assert.equal(sales.cart.value.length, 0)
  })
}

test('inactive products and incompatible stock-price units cannot be added', (t) => {
  const { db, sales, add } = setup(t)
  db.value.products[0].inactive = true
  add()
  assert.equal(sales.cart.value.length, 0)
  db.value.products[0].inactive = false
  db.value.products[0].basis = 'meter'
  add()
  assert.equal(sales.cart.value.length, 0)
})

test('printing a draft neither completes the sale nor changes stock', async (t) => {
  const { db, sales, add, prints } = setup(t)
  add()
  await sales.prepareInvoice()
  await sales.printInvoice()
  assert.equal(prints(), 0)
  assert.equal(db.value.sales.length, 0)
  assert.equal(db.value.products[0].shop, 10)
  assert.equal(sales.cart.value.length, 1)
})

test('sale can be completed directly from cart without preview or printing', async (t) => {
  const { db, sales, add, prints } = setup(t)
  add()
  assert.equal(sales.invoice.value, null)
  assert.equal(sales.completeSale(), true)
  assert.equal(prints(), 0)
  assert.equal(db.value.sales.length, 1)
  assert.equal(db.value.products[0].shop, 8)
  const id = sales.invoice.value.id
  sales.completeSale()
  await sales.reprint(db.value.sales[0])
  assert.equal(prints(), 1)
  assert.equal(db.value.sales.length, 1)
  assert.equal(db.value.sales[0].id, id)
  assert.equal(db.value.stockLedger.filter((entry) => entry.type === 'Penjualan').length, 1)
})

test('a print dialog failure cannot undo a completed sale or duplicate its ledger entries', async (t) => {
  const { db, sales, add } = setup(t)
  add()
  sales.completeSale()
  globalThis.window.print = () => {
    throw new Error('Printer unavailable')
  }
  assert.equal(await sales.printInvoice(), false)
  assert.equal(db.value.products[0].shop, 8)
  assert.equal(db.value.sales.length, 1)
  assert.equal(sales.invoiceSaved.value, true)
  assert.equal(db.value.stockLedger.filter((entry) => entry.type === 'Penjualan').length, 1)
})

test('retail and wholesale can coexist for the same foam while reserving stock together', async (t) => {
  const { db, sales, add } = setup(t)
  db.value.products[0].wholesalePrice = 38000
  add(1, 3)
  sales.priceType.value = 'wholesale'
  add(1, 2.5)
  assert.deepEqual(
    sales.cart.value.map((item) => [item.priceType, item.price, item.qty, item.total]),
    [
      ['retail', 42000, 3, 126000],
      ['wholesale', 38000, 2.5, 95000],
    ],
  )
  assert.equal(sales.total.value, 221000)
  await sales.prepareInvoice()
  assert.equal(sales.invoice.value.total, 221000)
  sales.completeSale()
  assert.equal(db.value.products[0].shop, 8)
  assert.deepEqual(
    db.value.sales[0].items.map((item) => item.priceType),
    ['retail', 'wholesale'],
  )
})

test('dakron wholesale charges and deducts weighed kg and a saved invoice preserves the original rate', async (t) => {
  const { db, sales, prints } = setup(t)
  db.value.products[1].wholesalePrice = 28000
  sales.selected.value = 2
  sales.priceType.value = 'wholesale'
  assert.equal(sales.selectedPrice.value, 28000)
  sales.weight.value = 5
  sales.addCart()
  db.value.products[1].wholesalePrice = 30000
  db.value.products[1].price = 34000
  sales.completeSale()
  assert.equal(db.value.sales[0].total, 140000)
  assert.equal(db.value.sales[0].items[0].price, 28000)
  assert.equal(db.value.sales[0].items[0].priceType, 'wholesale')
  assert.equal(db.value.products[1].shop, 37)
  db.value.products[1].wholesalePrice = 35000
  await sales.reprint(db.value.sales[0])
  assert.equal(sales.invoice.value.total, 140000)
  assert.equal(db.value.products[1].shop, 37)
  assert.equal(prints(), 1)
})

test('D30 wholesale uses sheet quantity for stock and invoice', (t) => {
  const { db, sales } = setup(t)
  db.value.products[2].wholesalePrice = 300000
  sales.selected.value = 3
  sales.priceType.value = 'wholesale'
  sales.qty.value = 2
  sales.addCart()
  assert.equal(sales.total.value, 600000)
  sales.completeSale()
  assert.equal(db.value.products[2].shop, 2)
  assert.equal(db.value.sales[0].items[0].qty, 2)
})

test('unconfigured wholesale price cannot silently fall back to retail or zero', (t) => {
  const { sales, add } = setup(t)
  sales.selected.value = 1
  sales.priceType.value = 'wholesale'
  assert.equal(sales.selectedPrice.value, null)
  add()
  assert.equal(sales.cart.value.length, 0)
})

test('changing product resets the price selection without repricing existing lines', (t) => {
  const { db, sales, add } = setup(t)
  db.value.products[0].wholesalePrice = 38000
  sales.selected.value = 1
  sales.priceType.value = 'wholesale'
  add(1, 3)
  sales.selected.value = 2
  assert.equal(sales.priceType.value, 'retail')
  assert.equal(sales.selectedPrice.value, 32000)
  assert.equal(sales.cart.value[0].priceType, 'wholesale')
  assert.equal(sales.cart.value[0].price, 38000)
})

for (const method of ['cash', 'transfer', 'qris']) {
  test(`completing a ${method} payment saves the chosen method without printing or duplicate stock mutations`, async (t) => {
    const { db, sales, add, prints } = setup(t)
    add()
    sales.paymentMethod.value = method
    await sales.prepareInvoice()
    assert.equal(sales.invoice.value.paymentMethod, method)
    assert.equal(sales.completeSale(), true)
    assert.equal(db.value.sales[0].paymentMethod, method)
    assert.equal(prints(), 0)
    assert.equal(sales.paymentMethod.value, 'cash')
    sales.paymentMethod.value = 'transfer'
    await sales.reprint(db.value.sales[0])
    assert.equal(sales.invoice.value.paymentMethod, method)
    assert.equal(db.value.products[0].shop, 8)
    assert.equal(db.value.stockLedger.filter((entry) => entry.type === 'Penjualan').length, 1)
  })
}

test('changing draft payment updates preview and latest selected method is saved', async (t) => {
  const { db, sales, add } = setup(t)
  add()
  await sales.prepareInvoice()
  assert.equal(sales.invoice.value.paymentMethod, 'cash')
  sales.paymentMethod.value = 'qris'
  assert.equal(sales.invoice.value.paymentMethod, 'qris')
  sales.completeSale()
  assert.equal(db.value.sales[0].paymentMethod, 'qris')
})

test('invalid payment method cannot save a sale or deduct stock', (t) => {
  const { db, sales, add } = setup(t)
  add()
  sales.paymentMethod.value = 'invalid'
  assert.equal(sales.completeSale(), false)
  assert.equal(db.value.sales.length, 0)
  assert.equal(db.value.products[0].shop, 10)
  assert.equal(sales.cart.value.length, 1)
})

test('reprinting an old sale while a new cart exists does not finalize the new cart by mistake', async (t) => {
  const { db, sales, add } = setup(t)
  add(1, 3)
  sales.completeSale()
  const old = db.value.sales[0]
  add(1, 3)
  sales.paymentMethod.value = 'qris'
  await sales.reprint(old)
  assert.equal(sales.cart.value.length, 1)
  assert.equal(sales.completeSale(), true)
  assert.equal(db.value.sales.length, 2)
  assert.notEqual(db.value.sales[0].id, old.id)
  assert.equal(db.value.sales[0].paymentMethod, 'qris')
  assert.equal(old.paymentMethod, 'cash')
  assert.equal(db.value.products[0].shop, 8)
})

test('KasBon completion creates one unpaid customer debt linked to the invoice and deducts stock once', async (t) => {
  const { db, sales, add, prints } = setup(t)
  add(2, 6.5)
  sales.paymentMethod.value = 'kasbon'
  sales.posCustomerKey.value = '__new__'
  sales.newCustomerName.value = '  Pak Budi  '
  sales.newCustomerContact.value = '08123456789'
  await sales.prepareInvoice()
  assert.equal(db.value.kasbons?.length || 0, 0)
  assert.equal(sales.invoice.value.customer.name, 'Pak Budi')
  assert.equal(sales.completeSale(), true)
  const sale = db.value.sales[0],
    credit = db.value.kasbons[0]
  assert.equal(sale.paymentMethod, 'kasbon')
  assert.equal(sale.customer.name, 'Pak Budi')
  assert.equal(sale.kasbonId, credit.id)
  assert.equal(credit.sourceSaleId, sale.id)
  assert.equal(credit.invoiceRef, sale.id)
  assert.equal(credit.amount, 273000)
  assert.equal(credit.paidAmount, 0)
  assert.equal(credit.customer, 'Pak Budi')
  assert.equal(credit.contact, '08123456789')
  assert.equal(db.value.products[0].shop, 8)
  assert.equal(prints(), 0)
  assert.equal(sales.posCustomerKey.value, '')
  sales.completeSale()
  await sales.reprint(sale)
  assert.equal(db.value.kasbons.length, 1)
  assert.equal(db.value.products[0].shop, 8)
  assert.equal(db.value.stockLedger.filter((entry) => entry.type === 'Penjualan').length, 1)
  assert.equal(sales.invoice.value.customer.name, 'Pak Budi')
})

test('KasBon requires a valid existing or named new customer before completing the sale', (t) => {
  const { db, sales, add } = setup(t)
  add()
  sales.paymentMethod.value = 'kasbon'
  assert.equal(sales.completeSale(), false)
  sales.posCustomerKey.value = 'missing'
  assert.equal(sales.completeSale(), false)
  sales.posCustomerKey.value = '__new__'
  sales.newCustomerName.value = '  '
  assert.equal(sales.completeSale(), false)
  assert.equal(db.value.sales.length, 0)
  assert.equal(db.value.kasbons?.length || 0, 0)
  assert.equal(db.value.products[0].shop, 10)
})

test('an existing customer can be selected and keeps a separate debt for each sale', (t) => {
  const { db, sales, add } = setup(t)
  db.value.kasbons = [{ id: 'old', customer: 'Ibu Sari', contact: '08111' }]
  for (let index = 0; index < 2; index++) {
    add(1, 3)
    sales.paymentMethod.value = 'kasbon'
    sales.posCustomerKey.value = 'ibu sari'
    assert.equal(sales.completeSale(), true)
  }
  assert.equal(db.value.kasbons.length, 3)
  assert.equal(db.value.kasbons[0].customer, 'Ibu Sari')
  assert.equal(db.value.kasbons[0].contact, '08111')
  assert.notEqual(db.value.kasbons[0].sourceSaleId, db.value.kasbons[1].sourceSaleId)
  assert.equal(sales.posCustomers.value.length, 1)
})

test('KasBon draft follows changed customer and payment choice without creating stray debts', async (t) => {
  const { db, sales, add } = setup(t)
  add()
  sales.paymentMethod.value = 'kasbon'
  sales.posCustomerKey.value = '__new__'
  sales.newCustomerName.value = 'Budi'
  await sales.prepareInvoice()
  sales.newCustomerName.value = 'Sari'
  assert.equal(sales.invoice.value.customer.name, 'Sari')
  sales.paymentMethod.value = 'cash'
  assert.equal(sales.invoice.value.customer, null)
  sales.completeSale()
  assert.equal(db.value.kasbons?.length || 0, 0)
  assert.equal(db.value.sales[0].customer, null)
})

test('failed stock validation leaves no KasBon record and zero-value KasBon sales are rejected', (t) => {
  const { db, sales, add } = setup(t)
  add()
  sales.paymentMethod.value = 'kasbon'
  sales.posCustomerKey.value = '__new__'
  sales.newCustomerName.value = 'Budi'
  db.value.products[0].shop = 0
  assert.equal(sales.completeSale(), false)
  assert.equal(db.value.kasbons?.length || 0, 0)
  assert.equal(db.value.sales.length, 0)
  sales.cart.value = []
  db.value.products[0].shop = 10
  db.value.products[0].price = 0
  add()
  assert.equal(sales.completeSale(), false)
  assert.equal(db.value.products[0].shop, 10)
  assert.equal(db.value.kasbons?.length || 0, 0)
})

test('invoice name is snapshotted separately while internal identity and stock remain original', async (t) => {
  const { db, sales, add } = setup(t)
  const product = db.value.products[0]
  product.invoiceName = ' Busa KW '
  add(2, 6.5)
  assert.equal(sales.cart.value[0].name, 'Busa D16 200 × 200')
  assert.equal(sales.cart.value[0].invoiceName, 'Busa KW')
  await sales.prepareInvoice()
  assert.equal(sales.invoice.value.items[0].invoiceName, 'Busa KW')
  assert.equal(sales.completeSale(), true)
  const saved = db.value.sales[0]
  product.invoiceName = 'Busa baru'
  product.name = 'Nama baru'
  product.variant = 'Ukuran baru'
  await sales.reprint(saved)
  assert.equal(saved.items[0].invoiceName, 'Busa KW')
  assert.equal(saved.items[0].name, 'Busa D16 200 × 200')
  assert.equal(saved.items[0].productId, product.id)
  assert.equal(product.shop, 8)
  assert.equal(db.value.stockLedger.find((x) => x.type === 'Penjualan').note, 'Busa D16 200 × 200')
})

test('empty invoice name uses the full original name and identical aliases never merge items', (t) => {
  const { db, sales, add } = setup(t)
  add(1, 1)
  assert.equal(sales.cart.value[0].invoiceName, 'Busa D16 200 × 200')
  db.value.products[0].invoiceName = 'Busa KW'
  db.value.products[2].invoiceName = 'Busa KW'
  add(1, 1)
  sales.selected.value = 3
  sales.qty.value = 1
  sales.addCart()
  assert.equal(sales.completeSale(), true)
  const items = db.value.sales[0].items
  assert.equal(items.length, 3)
  assert.equal(items[1].invoiceName, items[2].invoiceName)
  assert.notEqual(items[1].productId, items[2].productId)
})
