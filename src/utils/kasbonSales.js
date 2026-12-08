export function customerKey(name) {
  return name.trim().toLocaleLowerCase('id-ID')
}

export function createSaleKasbon(sale, date) {
  if (!sale.customer?.name?.trim())
    throw new Error('Pilih atau isi nama pelanggan untuk pembayaran KasBon.')
  if (!Number.isFinite(sale.total) || sale.total <= 0 || sale.total > Number.MAX_SAFE_INTEGER)
    throw new Error('Nominal KasBon harus positif dan valid.')
  const id = crypto.randomUUID()
  return {
    id,
    reference: `KB-${date.replaceAll('-', '')}-${id.slice(0, 8).toUpperCase()}`,
    sourceSaleId: sale.id,
    invoiceRef: sale.id,
    date,
    customer: sale.customer.name.trim(),
    contact: sale.customer.contact || '',
    amount: sale.total,
    paidAmount: 0,
    dueDate: '',
    note: 'KasBon dari penjualan POS.',
    createdAt: sale.date,
    updatedAt: sale.date,
    createdBy: 'Kasir',
    updatedBy: 'Kasir',
  }
}
