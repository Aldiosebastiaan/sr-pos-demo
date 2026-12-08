import { ref } from 'vue'
import { getProductPrice } from '../utils/productPricing.js'
import { initializeStockLedger } from '../services/stockLedger.js'

export function useCatalog({ confirm, db, modal, editId, notify }) {
  const productForm = ref({
    code: '',
    name: '',
    variant: '',
    invoiceName: '',
    unit: 'lembar',
    basis: 'kg',
    price: 0,
    wholesalePrice: null,
    wh: 0,
    shop: 0,
    transit: 0,
    min: 10,
  })
  function openProduct(p) {
    editId.value = p?.id || null
    productForm.value = p
      ? { ...p, invoiceName: p.invoiceName ?? '', wholesalePrice: p.wholesalePrice ?? null }
      : {
          code: '',
          name: '',
          variant: '',
          invoiceName: '',
          unit: 'lembar',
          basis: 'kg',
          price: 0,
          wholesalePrice: null,
          wh: 0,
          shop: 0,
          transit: 0,
          min: 10,
        }
    modal.value = true
  }
  function saveProduct() {
    const f = productForm.value
    try {
      getProductPrice(f, 'retail')
      if (f.wholesalePrice !== '' && f.wholesalePrice != null) getProductPrice(f, 'wholesale')
    } catch (error) {
      return notify(error.message)
    }
    const values = {
      ...f,
      invoiceName: (f.invoiceName || '').trim(),
      wholesalePrice: f.wholesalePrice === '' ? null : f.wholesalePrice,
    }
    const original = db.value.products.find((product) => product.id === editId.value)
    const unitChanged = original && original.unit !== f.unit
    if (unitChanged) {
      const hasStock = ['wh', 'shop', 'transit'].some((location) => original[location] !== 0)
      const hasHistory = db.value.stockLedger?.some(
        (entry) => entry.productId === original.id && entry.type !== 'Saldo awal',
      )
      if (hasStock || hasHistory)
        return notify(
          'Satuan stok tidak dapat diubah karena barang memiliki stok atau riwayat mutasi.',
        )
    }
    if (
      db.value.products.some(
        (p) => p.code.toLowerCase() === f.code.trim().toLowerCase() && p.id !== editId.value,
      )
    )
      return notify('Kode barang sudah digunakan.')
    if (editId.value)
      Object.assign(
        db.value.products.find((p) => p.id === editId.value),
        values,
      )
    else db.value.products.push({ ...values, code: f.code.trim(), id: Date.now() })
    if (unitChanged) {
      for (const entry of db.value.stockLedger || []) {
        if (entry.productId === original.id) entry.unit = f.unit
      }
    }
    initializeStockLedger(db.value)
    modal.value = false
    notify('Barang berhasil disimpan.')
  }
  function removeProduct(p) {
    if (confirm(`Nonaktifkan barang ${p.name}? Riwayat transaksi tetap disimpan.`)) {
      p.inactive = true
      notify('Barang dinonaktifkan.')
    }
  }

  return { productForm, openProduct, saveProduct, removeProduct }
}
