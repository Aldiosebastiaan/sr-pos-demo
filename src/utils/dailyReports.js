export function reportDateKey(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return value
  const date = new Date(value)
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(date)
    : null
}

function validDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function buildDailyReports(items, { period, from, to, today }) {
  if (!validDay(today)) return []
  let begin = today,
    end = today
  const date = new Date(today + 'T00:00:00Z')
  if (period === 'Rentang tanggal') {
    begin = from
    end = to
  } else if (period === 'Kemarin') {
    date.setUTCDate(date.getUTCDate() - 1)
    begin = end = date.toISOString().slice(0, 10)
  } else if (period === '7 hari terakhir') {
    date.setUTCDate(date.getUTCDate() - 6)
    begin = date.toISOString().slice(0, 10)
  } else if (period === 'Bulan ini') begin = today.slice(0, 7) + '-01'
  if (!validDay(begin) || !validDay(end) || begin > end) return []
  const grouped = new Map()
  for (const item of items) {
    const key = reportDateKey(item.date)
    if (!key || key < begin || key > end) continue
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key).push(item)
  }
  const result = []
  const cursor = new Date(end + 'T00:00:00Z')
  while (cursor.toISOString().slice(0, 10) >= begin) {
    const key = cursor.toISOString().slice(0, 10)
    const rows = grouped.get(key) || []
    result.push({
      date: key,
      rows,
      income: rows.reduce((sum, row) => sum + (row.income || 0), 0),
      expense: rows.reduce((sum, row) => sum + (row.expense || 0), 0),
    })
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }
  return result
}
