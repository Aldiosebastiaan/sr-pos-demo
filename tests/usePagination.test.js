import { test } from 'node:test'
import assert from 'node:assert/strict'
import { effectScope, ref } from 'vue'
import { usePagination } from '../src/composables/usePagination.js'

function setup(t, count = 31) {
  const scope = effectScope()
  t.after(() => scope.stop())
  const source = ref(Array.from({ length: count }, (_, id) => ({ id, amount: 100 })))
  const filter = ref({ period: 'today', search: '' })
  const pagination = scope.run(() => usePagination(source, { resetKey: filter }))
  return { source, filter, ...pagination }
}

test('pagination slices rows without changing data, totals or export source', (t) => {
  const p = setup(t)
  assert.equal(p.total.value, 31)
  assert.equal(p.pageCount.value, 4)
  p.goTo(3)
  assert.deepEqual(
    p.rows.value.map((x) => x.id),
    [20, 21, 22, 23, 24, 25, 26, 27, 28, 29],
  )
  assert.equal(
    p.source.value.reduce((sum, x) => sum + x.amount, 0),
    3100,
  )
  assert.equal(p.rows.value[0], p.source.value[20])
  // Cart action must use the full collection offset on later pages.
  p.source.value.splice(p.start.value + 2, 1)
  assert.equal(
    p.source.value.some((x) => x.id === 22),
    false,
  )
  assert.equal(
    p.source.value.some((x) => x.id === 2),
    true,
  )
})

test('changing period/search with the same number of rows resets the page', (t) => {
  const p = setup(t)
  p.goTo(3)
  p.filter.value.search = 'busa'
  assert.equal(p.page.value, 1)
  p.goTo(2)
  p.filter.value.period = 'month'
  assert.equal(p.page.value, 1)
  p.goTo(3)
  p.size.value = 25
  assert.equal(p.page.value, 1)
  assert.equal(p.rows.value.length, 25)
})

test('deleting the final row on a page clamps to the last available page', (t) => {
  const p = setup(t, 21)
  p.goTo(3)
  p.source.value.pop()
  assert.equal(p.page.value, 2)
  p.source.value = []
  assert.equal(p.page.value, 1)
  assert.equal(p.pageCount.value, 1)
  assert.deepEqual(p.rows.value, [])
  p.goTo(100)
  assert.equal(p.start.value, 0)
})

test('navigation boundaries and a bounded number of page buttons work for large lists', (t) => {
  const p = setup(t, 1000)
  p.goTo(500)
  assert.equal(p.page.value, 100)
  assert.deepEqual(p.pages.value, [96, 97, 98, 99, 100])
  p.goTo(50)
  assert.deepEqual(p.pages.value, [48, 49, 50, 51, 52])
  p.goTo(-3)
  assert.equal(p.page.value, 1)
})
