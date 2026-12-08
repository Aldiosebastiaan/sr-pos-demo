import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildDailyReports, reportDateKey } from '../src/utils/dailyReports.js'
const options = { today: '2026-12-07', period: '7 hari terakhir' }
test('seven-day filter yields seven separate tables including days without records', () => {
  const result = buildDailyReports(
    [
      { id: 'a', date: '2026-12-07', income: 100 },
      { id: 'b', date: '2026-12-07', income: 50 },
      { id: 'c', date: '2026-12-07', expense: 20 },
      { id: 'd', date: '2026-12-01', income: 200 },
      { id: 'outside', date: '2026-11-30', income: 999 },
    ],
    options,
  )
  assert.equal(result.length, 7)
  assert.equal(result[0].date, '2026-12-07')
  assert.equal(result[6].date, '2026-12-01')
  assert.equal(result[0].rows.length, 3)
  assert.equal(result[0].income, 150)
  assert.equal(result[0].expense, 20)
  assert.deepEqual(result[1].rows, [])
  assert.equal(
    result.reduce((sum, x) => sum + x.income, 0),
    350,
  )
})
test('grouping uses Jakarta dates at UTC midnight boundaries', () => {
  assert.equal(reportDateKey('2026-12-06T18:00:00Z'), '2026-12-07')
  const result = buildDailyReports([{ date: '2026-12-06T18:00:00Z', income: 100 }], {
    today: '2026-12-07',
    period: 'Hari ini',
  })
  assert.equal(result[0].income, 100)
})
test('yesterday, month, leap-year custom dates and invalid ranges are respected', () => {
  assert.equal(buildDailyReports([], { ...options, period: 'Kemarin' })[0].date, '2026-12-06')
  assert.equal(buildDailyReports([], { ...options, period: 'Bulan ini' }).length, 7)
  const custom = { ...options, period: 'Rentang tanggal', from: '2024-02-28', to: '2024-03-01' }
  assert.deepEqual(
    buildDailyReports([], custom).map((x) => x.date),
    ['2024-03-01', '2024-02-29', '2024-02-28'],
  )
  assert.deepEqual(buildDailyReports([], { ...custom, from: '2024-03-02' }), [])
  assert.deepEqual(buildDailyReports([], { ...custom, to: '2024-02-30' }), [])
})
