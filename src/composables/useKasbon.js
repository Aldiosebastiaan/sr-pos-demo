import { computed, ref, watch } from 'vue'

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false
  const parsed = new Date(value + 'T00:00:00Z')
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export function useKasbon({ db, role, page, search, inPeriod, notify, confirm, day, money }) {
  db.value.kasbons ??= []
  const emptyForm = () => ({
    date: day(),
    customer: '',
    contact: '',
    amount: '',
    paidAmount: 0,
    initialPaymentMethod: 'cash',
    dueDate: '',
    invoiceRef: '',
    note: '',
  })
  const kasbonForm = ref(emptyForm())
  const editingKasbonId = ref(null)
  const paymentTargetId = ref(null)
  const paymentForm = ref({ date: day(), amount: '', method: 'cash', note: '' })
  const paymentKasbon = computed(() =>
    db.value.kasbons.find((entry) => entry.id === paymentTargetId.value),
  )
  function normalizePayments(entry) {
    if (!entry.payments) {
      entry.payments = []
      entry.openingPaidAmount = entry.paidAmount || 0
    }
    return entry
  }
  function closeKasbonPayments() {
    paymentTargetId.value = null
  }
  function openKasbonPayments(entry) {
    const saved = db.value.kasbons.find((item) => item.id === entry.id)
    if (!saved) return notify('Catatan kasbon tidak ditemukan.')
    normalizePayments(saved)
    paymentTargetId.value = saved.id
    paymentForm.value = { date: day(), amount: '', method: 'cash', note: '' }
  }
  function saveKasbonPayment() {
    const entry = paymentKasbon.value,
      form = paymentForm.value
    if (!entry) return notify('Pilih kasbon terlebih dahulu.')
    normalizePayments(entry)
    const amount = Number(form.amount),
      remaining = entry.amount - entry.paidAmount
    if (!validDate(form.date) || form.date < entry.date)
      return notify('Tanggal pembayaran harus valid dan tidak sebelum tanggal kasbon.')
    if (!['cash', 'transfer', 'qris'].includes(form.method))
      return notify('Metode pembayaran tidak valid.')
    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > remaining ||
      amount > Number.MAX_SAFE_INTEGER
    )
      return notify('Nominal cicilan harus positif dan tidak melebihi sisa utang.')
    const timestamp = new Date().toISOString()
    entry.payments.push({
      id: crypto.randomUUID(),
      date: form.date,
      amount,
      method: form.method,
      note: form.note.trim(),
      createdAt: timestamp,
      createdBy: role.value,
    })
    entry.paidAmount =
      amount === remaining
        ? entry.amount
        : Math.min(
            entry.amount,
            (entry.openingPaidAmount || 0) +
              entry.payments.reduce((sum, payment) => sum + payment.amount, 0),
          )
    entry.updatedAt = timestamp
    entry.updatedBy = role.value
    if (editingKasbonId.value === entry.id) cancelKasbonEdit()
    paymentForm.value = { date: day(), amount: '', method: 'cash', note: '' }
    notify(
      entry.paidAmount === entry.amount
        ? 'Pembayaran disimpan. KasBon sudah Lunas.'
        : 'Cicilan berhasil disimpan.',
    )
    return true
  }
  watch(page, closeKasbonPayments)
  const kasbonCustomers = computed(() =>
    [...new Set(db.value.kasbons.map((entry) => entry.customer))].sort(),
  )
  const kasbons = computed(() => {
    const query = search.value.trim().toLocaleLowerCase('id-ID')
    return db.value.kasbons
      .filter(
        (entry) =>
          inPeriod(entry.date) &&
          `${entry.customer} ${entry.reference} ${entry.contact} ${entry.invoiceRef}`
            .toLocaleLowerCase('id-ID')
            .includes(query),
      )
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
  })
  const kasbonSummary = computed(() =>
    kasbons.value.reduce(
      (totals, entry) => ({
        amount: totals.amount + entry.amount,
        paid: totals.paid + entry.paidAmount,
        remaining: totals.remaining + entry.amount - entry.paidAmount,
      }),
      { amount: 0, paid: 0, remaining: 0 },
    ),
  )
  const kasbonStatus = (entry) =>
    entry.paidAmount === entry.amount
      ? 'Lunas'
      : entry.paidAmount > 0
        ? 'Sebagian dibayar'
        : 'Belum lunas'

  function cancelKasbonEdit() {
    editingKasbonId.value = null
    kasbonForm.value = emptyForm()
  }
  watch(page, cancelKasbonEdit)

  function editKasbon(entry) {
    const saved = db.value.kasbons.find((item) => item.id === entry.id)
    if (!saved) return notify('Catatan kasbon tidak ditemukan.')
    editingKasbonId.value = saved.id
    kasbonForm.value = { ...saved }
  }

  function saveKasbon() {
    const form = kasbonForm.value
    const existing = db.value.kasbons.find((entry) => entry.id === editingKasbonId.value)
    if (editingKasbonId.value && !existing) return notify('Catatan kasbon tidak ditemukan.')
    if (existing && Number(form.paidAmount) !== existing.paidAmount)
      return notify('Gunakan Bayar cicilan untuk mencatat pembayaran beserta riwayatnya.')
    const linked = !!existing?.sourceSaleId
    if (
      linked &&
      (form.customer.trim() !== existing.customer ||
        form.date !== existing.date ||
        Number(form.amount) !== existing.amount ||
        form.invoiceRef.trim() !== existing.invoiceRef)
    )
      return notify(
        'Pelanggan, tanggal, nominal, dan referensi kasbon POS mengikuti nota asal dan tidak dapat diubah.',
      )
    const amount = Number(form.amount),
      paidAmount = Number(form.paidAmount)
    if (!form.customer.trim()) return notify('Isi nama pelanggan terlebih dahulu.')
    if (!validDate(form.date)) return notify('Tanggal kasbon tidak valid.')
    if (form.dueDate && (!validDate(form.dueDate) || form.dueDate < form.date))
      return notify('Jatuh tempo harus sama atau setelah tanggal kasbon.')
    if (
      !(linked
        ? Number.isFinite(amount) && amount <= Number.MAX_SAFE_INTEGER
        : Number.isSafeInteger(amount)) ||
      amount <= 0
    )
      return notify('Nominal kasbon harus bilangan Rupiah positif.')
    if (
      form.paidAmount === '' ||
      !(linked ? Number.isFinite(paidAmount) : Number.isSafeInteger(paidAmount)) ||
      paidAmount < 0 ||
      paidAmount > amount
    )
      return notify('Sudah dibayar harus nol atau positif, dan tidak melebihi nominal kasbon.')
    if (
      !existing &&
      paidAmount > 0 &&
      !['cash', 'transfer', 'qris'].includes(form.initialPaymentMethod || 'cash')
    )
      return notify('Metode pembayaran awal tidak valid.')
    const timestamp = new Date().toISOString()
    const id = existing?.id || crypto.randomUUID()
    const entry = {
      id,
      sourceSaleId: existing?.sourceSaleId || null,
      reference:
        existing?.reference ||
        `KB-${form.date.replaceAll('-', '')}-${id.slice(0, 8).toUpperCase()}`,
      date: form.date,
      customer: form.customer.trim(),
      contact: form.contact.trim(),
      amount,
      paidAmount,
      payments:
        existing?.payments ||
        (paidAmount > 0
          ? [
              {
                id: crypto.randomUUID(),
                date: form.date,
                amount: paidAmount,
                method: form.initialPaymentMethod || 'cash',
                note: 'Pembayaran awal',
                createdAt: timestamp,
                createdBy: role.value,
              },
            ]
          : []),
      openingPaidAmount: existing ? (existing.openingPaidAmount ?? existing.paidAmount) : 0,
      dueDate: form.dueDate,
      invoiceRef: form.invoiceRef.trim(),
      note: form.note.trim(),
      createdAt: existing?.createdAt || timestamp,
      createdBy: existing?.createdBy || role.value,
      updatedAt: timestamp,
      updatedBy: role.value,
    }
    if (existing) Object.assign(existing, entry)
    else db.value.kasbons.unshift(entry)
    cancelKasbonEdit()
    notify(
      inPeriod(entry.date)
        ? 'Kasbon berhasil disimpan.'
        : 'Kasbon disimpan. Sesuaikan filter periode untuk melihat catatan tersebut.',
    )
    return true
  }

  function deleteKasbon(entry) {
    const saved = db.value.kasbons.find((item) => item.id === entry.id)
    if (!saved) return notify('Catatan kasbon tidak ditemukan.')
    if (saved.sourceSaleId)
      return notify(
        'KasBon ini terkait penjualan POS dan tidak dapat dihapus. Catat pembayaran melalui Bayar cicilan agar referensi nota tetap terjaga.',
      )
    if (
      !confirm(
        `Hapus kasbon ${saved.customer} (${saved.reference}) senilai ${money(saved.amount)}?`,
      )
    )
      return
    db.value.kasbons = db.value.kasbons.filter((item) => item.id !== saved.id)
    if (editingKasbonId.value === saved.id) cancelKasbonEdit()
    notify('Catatan kasbon dihapus.')
    return true
  }

  return {
    paymentForm,
    paymentKasbon,
    openKasbonPayments,
    closeKasbonPayments,
    saveKasbonPayment,
    kasbonForm,
    editingKasbonId,
    kasbonCustomers,
    kasbons,
    kasbonSummary,
    kasbonStatus,
    cancelKasbonEdit,
    editKasbon,
    saveKasbon,
    deleteKasbon,
  }
}
