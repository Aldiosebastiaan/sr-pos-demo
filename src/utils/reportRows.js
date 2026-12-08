import { paymentMethodLabel } from './paymentMethods.js'

export function buildReportRows(sales, expenses) {
  const rows = [
    [
      'Tanggal',
      'Referensi',
      'Jenis',
      'Keterangan',
      'Lembar',
      'Qty',
      'Harga Satuan',
      'Pembayaran',
      'Penjualan',
      'Pengeluaran',
    ],
  ]
  for (const sale of sales) {
    for (const item of sale.items) {
      rows.push([
        sale.date,
        sale.id,
        'Penjualan',
        item.name,
        (item.sheetQty ?? (item.stockUnit === 'lembar' ? item.stockQty : null)) > 0
          ? (item.sheetQty ?? item.stockQty)
          : '',
        item.qty,
        item.price,
        paymentMethodLabel(sale.paymentMethod),
        item.total,
        0,
      ])
    }
  }
  for (const expense of expenses)
    rows.push([
      expense.date,
      expense.id,
      expense.category,
      expense.note,
      '',
      '',
      '',
      '',
      0,
      expense.amount,
    ])
  return rows
}
