export const paymentMethods = {
  cash: 'Tunai',
  transfer: 'Transfer',
  qris: 'QRIS',
  kasbon: 'KasBon',
}

export function validatePaymentMethod(method) {
  if (!Object.hasOwn(paymentMethods, method)) throw new Error('Pilih metode pembayaran yang valid.')
  return method
}

export function paymentMethodLabel(method) {
  // Sales created before payment selection existed were recorded as cash.
  return method == null ? paymentMethods.cash : paymentMethods[method] || '—'
}
