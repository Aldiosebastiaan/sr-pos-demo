const wholeUnits = new Set(['lembar', 'pcs', 'kaleng'])

export function addStockQuantities(left, right) {
  // Avoid residual quantities such as 0.3 - 0.1 - 0.2 for ordinary decimal stock.
  return Number((left + right).toPrecision(15))
}

function positiveNumber(value, message) {
  const number = Number(value)
  if (!Number.isFinite(number) || number <= 0) throw new Error(message)
  return number
}

export function calculateSaleLine(product, { quantity, weight }) {
  if (product.inactive) throw new Error('Barang sudah dinonaktifkan.')
  if (!Number.isFinite(product.price) || product.price < 0)
    throw new Error('Harga barang tidak valid. Periksa master barang.')
  if (product.unit !== product.basis && !(product.unit === 'lembar' && product.basis === 'kg'))
    throw new Error('Satuan stok dan dasar harga barang tidak sesuai. Periksa master barang.')

  const weighed = product.basis === 'kg'
  const measuredWeight = weighed
    ? positiveNumber(weight, 'Masukkan berat hasil penimbangan yang positif dan valid.')
    : null
  const stockQty =
    product.unit === 'kg'
      ? measuredWeight
      : positiveNumber(quantity, 'Masukkan jumlah barang yang positif dan valid.')
  if (wholeUnits.has(product.unit) && !Number.isSafeInteger(stockQty))
    throw new Error(`Jumlah ${product.unit} harus bilangan bulat positif.`)

  const invoiceQty = weighed ? measuredWeight : stockQty
  const total = product.price * invoiceQty
  if (!Number.isFinite(total) || total > Number.MAX_SAFE_INTEGER)
    throw new Error('Nilai transaksi terlalu besar atau tidak valid.')

  return {
    stockUnit: product.unit,
    priceBasis: product.basis,
    stockQty,
    sheetQty: product.unit === 'lembar' ? stockQty : null,
    weight: measuredWeight,
    qty: invoiceQty,
    total,
  }
}
