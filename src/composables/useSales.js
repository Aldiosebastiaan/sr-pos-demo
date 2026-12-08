import { ref, computed, nextTick, watch } from 'vue'
import {
  paymentMethods,
  paymentMethodLabel,
  validatePaymentMethod,
} from '../utils/paymentMethods.js'
import { customerKey, createSaleKasbon } from '../utils/kasbonSales.js'
import { getProductPrice, priceTypes } from '../utils/productPricing.js'
import { applyStockChanges } from '../services/stockLedger.js'
import { addStockQuantities, calculateSaleLine } from '../utils/salesCalculation.js'

export function useSales({ db, notify, day }) {
  const cart = ref([]),
    selected = ref(''),
    qty = ref(1),
    weight = ref(''),
    priceType = ref('retail'),
    paymentMethod = ref('cash'),
    posCustomerKey = ref(''),
    newCustomerName = ref(''),
    newCustomerContact = ref(''),
    invoice = ref(null)
  const posCustomers = computed(() => {
    const customers = new Map()
    for (const entry of db.value.kasbons || []) {
      const key = customerKey(entry.customer)
      if (!customers.has(key))
        customers.set(key, { key, name: entry.customer, contact: entry.contact || '' })
    }
    return [...customers.values()].sort((a, b) => a.name.localeCompare(b.name, 'id-ID'))
  })
  const selectedCustomer = computed(() => {
    if (paymentMethod.value !== 'kasbon') return null
    if (posCustomerKey.value === '__new__')
      return { name: newCustomerName.value.trim(), contact: newCustomerContact.value.trim() }
    const customer = posCustomers.value.find((item) => item.key === posCustomerKey.value)
    return customer ? { name: customer.name, contact: customer.contact } : null
  })
  function clearPosCustomer() {
    posCustomerKey.value = ''
    newCustomerName.value = ''
    newCustomerContact.value = ''
  }
  const chosen = computed(() => db.value.products.find((p) => p.id === Number(selected.value)))
  const selectedPrice = computed(() => {
    if (!chosen.value) return null
    try {
      return getProductPrice(chosen.value, priceType.value)
    } catch {
      return null
    }
  })
  watch(
    selected,
    () => {
      priceType.value = 'retail'
    },
    { flush: 'sync' },
  )
  const total = computed(() => cart.value.reduce((s, x) => s + x.total, 0))
  const invoiceSaved = computed(
    () => !!invoice.value && db.value.sales.some((sale) => sale.id === invoice.value.id),
  )

  function refreshDraftInvoice() {
    if (!invoice.value || invoiceSaved.value) return
    if (!cart.value.length) {
      invoice.value = null
      return
    }
    invoice.value = {
      ...invoice.value,
      paymentMethod: paymentMethod.value,
      customer: selectedCustomer.value ? { ...selectedCustomer.value } : null,
      items: cart.value.map((item) => ({ ...item })),
      total: total.value,
    }
  }

  watch(
    [cart, paymentMethod, posCustomerKey, newCustomerName, newCustomerContact],
    refreshDraftInvoice,
    { deep: true, flush: 'sync' },
  )

  function validateStock() {
    const allocated = new Map()
    try {
      validatePaymentMethod(paymentMethod.value)
      if (paymentMethod.value === 'kasbon' && !selectedCustomer.value?.name)
        throw new Error('Pilih atau isi nama pelanggan untuk pembayaran KasBon.')
      for (const item of cart.value) {
        const product = db.value.products.find((product) => product.id === item.productId)
        if (!product) throw new Error('Barang tidak ditemukan. Periksa kembali keranjang.')
        if (item.stockUnit !== product.unit || item.priceBasis !== product.basis)
          throw new Error(
            'Satuan barang berubah. Hapus lalu tambahkan kembali barang ke keranjang.',
          )
        if (!Object.hasOwn(priceTypes, item.priceType))
          throw new Error('Jenis harga barang tidak valid.')
        const expected = calculateSaleLine(
          { ...product, price: item.price },
          { quantity: item.stockQty, weight: item.weight },
        )
        if (
          expected.stockQty !== item.stockQty ||
          expected.qty !== item.qty ||
          expected.total !== item.total
        )
          throw new Error('Perhitungan barang tidak sesuai. Hapus lalu tambahkan kembali barang.')
        allocated.set(
          item.productId,
          addStockQuantities(allocated.get(item.productId) || 0, expected.stockQty),
        )
      }
      if (!Number.isFinite(total.value) || total.value > Number.MAX_SAFE_INTEGER)
        throw new Error('Total transaksi terlalu besar atau tidak valid.')
      for (const [id, required] of allocated) {
        const product = db.value.products.find((product) => product.id === id)
        if (!Number.isFinite(product.shop) || product.shop < 0 || required > product.shop)
          throw new Error('Stok berubah atau tidak mencukupi. Periksa kembali keranjang.')
      }
      return true
    } catch (error) {
      notify(error.message)
      return false
    }
  }

  function addCart() {
    const product = chosen.value
    if (!product) return notify('Pilih barang terlebih dahulu.')
    try {
      const price = getProductPrice(product, priceType.value)
      const calculation = calculateSaleLine(
        { ...product, price },
        { quantity: qty.value, weight: weight.value },
      )
      const reserved = cart.value
        .filter((item) => item.productId === product.id)
        .reduce((sum, item) => addStockQuantities(sum, item.stockQty), 0)
      if (!Number.isFinite(product.shop) || product.shop < 0)
        throw new Error('Stok toko tidak valid. Periksa persediaan barang.')
      if (addStockQuantities(reserved, calculation.stockQty) > product.shop)
        throw new Error('Jumlah melebihi stok toko, termasuk barang yang sudah ada di keranjang.')
      cart.value.push({
        id: crypto.randomUUID(),
        productId: product.id,
        name: [product.name, product.variant].filter(Boolean).join(' '),
        invoiceName:
          product.invoiceName?.trim() || [product.name, product.variant].filter(Boolean).join(' '),
        price,
        priceType: priceType.value,
        ...calculation,
      })
      if (invoiceSaved.value) invoice.value = null
      notify('Barang ditambahkan ke keranjang.')
      qty.value = 1
      weight.value = ''
    } catch (error) {
      notify(error.message)
    }
  }
  async function prepareInvoice() {
    if (cart.value.length) {
      if (!validateStock()) return
      const date = new Date().toISOString()
      const id =
        !invoiceSaved.value && invoice.value
          ? invoice.value.id
          : `SR-${day().replaceAll('-', '')}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
      invoice.value = {
        id,
        date,
        paymentMethod: paymentMethod.value,
        customer: selectedCustomer.value ? { ...selectedCustomer.value } : null,
        items: cart.value.map((item) => ({ ...item })),
        total: total.value,
      }
      notify('Pratinjau nota siap. Keranjang masih dapat diubah; penjualan belum disimpan.')
    } else if (!invoice.value) return
    await nextTick()
    document
      .getElementById('invoice-preview')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function completeSale() {
    if (invoiceSaved.value && !cart.value.length) return true
    if (!cart.value.length) {
      notify('Keranjang masih kosong.')
      return false
    }
    if (!validateStock()) return false
    if (invoiceSaved.value) invoice.value = null
    if (!invoice.value) {
      invoice.value = {
        id: `SR-${day().replaceAll('-', '')}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        date: new Date().toISOString(),
        items: cart.value.map((item) => ({ ...item })),
        total: total.value,
      }
    }
    refreshDraftInvoice()
    const sale = {
      ...invoice.value,
      paymentMethod: paymentMethod.value,
      customer: selectedCustomer.value ? { ...selectedCustomer.value } : null,
      date: new Date().toISOString(),
      items: invoice.value.items.map((item) => ({ ...item })),
    }
    let creditEntry = null
    try {
      if (sale.paymentMethod === 'kasbon') {
        if (db.value.kasbons?.some((entry) => entry.sourceSaleId === sale.id))
          throw new Error('KasBon untuk nota ini sudah tercatat.')
        creditEntry = createSaleKasbon(sale, day())
        sale.kasbonId = creditEntry.id
      }
      const recorded = applyStockChanges(
        db.value,
        sale.items.map((item, index) => ({
          key: `sale:${sale.id}:${index}`,
          productId: item.productId,
          location: 'shop',
          delta: -item.stockQty,
          type: 'Penjualan',
          reference: sale.id,
          actor: 'Kasir',
          date: sale.date,
          note: item.name,
        })),
      )
      if (!recorded) {
        notify('Mutasi penjualan ini sudah dicatat sebelumnya.')
        return false
      }
    } catch (error) {
      notify(error.message)
      return false
    }
    db.value.sales.unshift(sale)
    if (creditEntry) {
      db.value.kasbons ??= []
      db.value.kasbons.unshift(creditEntry)
    }
    invoice.value = sale
    cart.value = []
    paymentMethod.value = 'cash'
    clearPosCustomer()
    notify(
      'Penjualan selesai dan tersimpan. Nota dapat dicetak kapan saja melalui riwayat penjualan.',
    )
    return true
  }

  async function printInvoice() {
    const saved = invoice.value && db.value.sales.find((sale) => sale.id === invoice.value.id)
    if (!saved) return notify('Selesaikan penjualan terlebih dahulu sebelum mencetak nota.')
    invoice.value = saved
    await nextTick()
    try {
      window.print()
      notify('Dialog cetak dibuka. Transaksi dan stok tetap sama.')
      return true
    } catch {
      notify('Dialog cetak tidak dapat dibuka. Penjualan tetap tersimpan; silakan cetak ulang.')
      return false
    }
  }

  async function reprint(sale) {
    const saved = db.value.sales.find((item) => item.id === sale.id)
    if (!saved) return notify('Selesaikan penjualan terlebih dahulu sebelum mencetak nota.')
    invoice.value = saved
    await printInvoice()
  }

  return {
    cart,
    selected,
    qty,
    weight,
    priceType,
    paymentMethod,
    posCustomerKey,
    newCustomerName,
    newCustomerContact,
    posCustomers,
    clearPosCustomer,
    paymentMethods,
    paymentMethodLabel,
    selectedPrice,
    priceTypes,
    invoice,
    invoiceSaved,
    chosen,
    total,
    addCart,
    prepareInvoice,
    completeSale,
    printInvoice,
    reprint,
  }
}
