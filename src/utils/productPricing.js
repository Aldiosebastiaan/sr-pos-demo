export const priceTypes = { retail: 'Eceran', wholesale: 'Grosir' }

export function getProductPrice(product, type = 'retail') {
  if (!Object.hasOwn(priceTypes, type)) throw new Error('Jenis harga tidak valid.')
  const price = type === 'wholesale' ? product.wholesalePrice : product.price
  if (price == null || price === '')
    throw new Error(`Harga ${priceTypes[type].toLowerCase()} belum diatur di Master Barang.`)
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0)
    throw new Error(`Harga ${priceTypes[type].toLowerCase()} harus angka nol atau positif.`)
  return price
}

export function initializeProductPricing(state) {
  for (const product of state.products) {
    // Existing price remains the retail price; never invent or infer a wholesale discount.
    if (!Object.hasOwn(product, 'wholesalePrice')) product.wholesalePrice = null
  }
  return state
}
