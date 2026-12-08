import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ref } from 'vue'
import { getProductPrice, initializeProductPricing } from '../src/utils/productPricing.js'
import { useCatalog } from '../src/composables/useCatalog.js'

test('old catalog retains retail price, has no invented wholesale price, and invoices stay unchanged', () => {
  const state = {
    products: [
      { id: 1, price: 42000 },
      { id: 2, price: 32000, wholesalePrice: 28000 },
      { id: 3, price: 100, wholesalePrice: 0 },
    ],
    sales: [{ items: [{ price: 39000 }] }],
  }
  initializeProductPricing(state)
  initializeProductPricing(state)
  assert.equal(state.products[0].price, 42000)
  assert.equal(state.products[0].wholesalePrice, null)
  assert.equal(state.products[1].wholesalePrice, 28000)
  assert.equal(getProductPrice(state.products[2], 'wholesale'), 0)
  assert.deepEqual(state.sales, [{ items: [{ price: 39000 }] }])
})

for (const value of [null, undefined, '', -1, NaN, Infinity, '35000']) {
  test(`invalid or unconfigured wholesale price is rejected: ${String(value)}`, () => {
    assert.throws(() => getProductPrice({ price: 42000, wholesalePrice: value }, 'wholesale'))
  })
}

test('unknown pricing types are rejected', () => {
  assert.throws(() => getProductPrice({ price: 42000, wholesalePrice: 38000 }, 'other'))
})

function catalog() {
  const db = ref({ products: [], stockLedger: [] }),
    modal = ref(false),
    editId = ref(null)
  const messages = []
  return {
    db,
    modal,
    messages,
    ...useCatalog({ db, modal, editId, confirm: () => true, notify: (m) => messages.push(m) }),
  }
}

test('catalog saves and edits both prices while wholesale can be left unconfigured', () => {
  const ctx = catalog()
  ctx.openProduct()
  Object.assign(ctx.productForm.value, {
    code: 'BS-001',
    name: 'Busa',
    price: 42000,
    wholesalePrice: 38000,
  })
  ctx.saveProduct()
  assert.equal(ctx.db.value.products.length, 1)
  assert.equal(ctx.db.value.products[0].price, 42000)
  assert.equal(ctx.db.value.products[0].wholesalePrice, 38000)
  ctx.openProduct(ctx.db.value.products[0])
  ctx.productForm.value.wholesalePrice = ''
  ctx.saveProduct()
  assert.equal(ctx.db.value.products[0].wholesalePrice, null)
  assert.equal(ctx.db.value.products[0].price, 42000)
})

test('invalid master prices cannot overwrite saved prices', () => {
  const ctx = catalog()
  ctx.openProduct()
  Object.assign(ctx.productForm.value, {
    code: 'BS-001',
    name: 'Busa',
    price: 42000,
    wholesalePrice: 38000,
  })
  ctx.saveProduct()
  for (const field of ['price', 'wholesalePrice']) {
    ctx.openProduct(ctx.db.value.products[0])
    ctx.productForm.value[field] = -1
    ctx.saveProduct()
    assert.equal(ctx.modal.value, true)
    assert.equal(ctx.db.value.products[0].price, 42000)
    assert.equal(ctx.db.value.products[0].wholesalePrice, 38000)
  }
})

test('catalog saves optional invoice name without replacing actual product identity', () => {
  const ctx = catalog()
  ctx.openProduct()
  assert.equal(ctx.productForm.value.invoiceName, '')
  Object.assign(ctx.productForm.value, {
    code: 'D18',
    name: 'Busa D18',
    variant: '200 × 200',
    invoiceName: ' Busa KW ',
  })
  ctx.saveProduct()
  const product = ctx.db.value.products[0]
  assert.equal(product.invoiceName, 'Busa KW')
  assert.equal(product.name, 'Busa D18')
  assert.equal(product.variant, '200 × 200')
  ctx.openProduct(product)
  ctx.productForm.value.invoiceName = '   '
  ctx.saveProduct()
  assert.equal(product.invoiceName, '')
  delete product.invoiceName
  ctx.openProduct(product)
  assert.equal(ctx.productForm.value.invoiceName, '')
})
