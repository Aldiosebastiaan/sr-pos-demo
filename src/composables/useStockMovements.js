import { ref, computed, watch } from 'vue'
import { applyStockChanges } from '../services/stockLedger.js'

export function useStockMovements({ confirm, db, role, page, notify, inPeriod, day }) {
  const movement = ref({ productId: '', packages: 1, contents: 1, kg: '', supplier: '', note: '' })
  const editingMovementId = ref(null)

  function cancelMovementEdit() {
    editingMovementId.value = null
    movement.value = { productId: '', packages: 1, contents: 1, kg: '', supplier: '', note: '' }
  }

  function editMovement(item) {
    if (role.value !== 'Owner' || item.type !== 'transfer' || item.status !== 'Draft') return
    editingMovementId.value = item.id
    movement.value = {
      productId: item.productId,
      packages: item.packages,
      contents: item.physical > 0 ? item.physical / Number(item.packages) : item.contents,
      kg: item.kg,
      supplier: item.supplier,
      note: item.note,
    }
  }

  watch([page, role], cancelMovementEdit)
  const movementType = computed(() =>
    page.value === 'Transfer ke toko'
      ? 'transfer'
      : page.value === 'Pengajuan Restok'
        ? 'restock'
        : 'receive',
  )
  const movements = computed(() =>
    db.value.movements.filter(
      (x) =>
        inPeriod(x.date) &&
        (page.value === 'Penerimaan Barang' && role.value === 'Kasir'
          ? x.type === 'transfer' && x.status !== 'Draft'
          : x.type === movementType.value),
    ),
  )
  function addMovement() {
    const editing = editingMovementId.value !== null
    const existing = editing
      ? db.value.movements.find((item) => item.id === editingMovementId.value)
      : null
    if (
      editing &&
      (!existing ||
        existing.status !== 'Draft' ||
        existing.type !== 'transfer' ||
        role.value !== 'Owner' ||
        page.value !== 'Transfer ke toko')
    )
      return notify('Draft transfer ini tidak dapat diedit lagi.')
    const f = movement.value,
      p = db.value.products.find((p) => p.id === Number(f.productId))
    if (!p) return
    if (!Number.isInteger(Number(f.packages)) || Number(f.packages) <= 0 || Number(f.contents) <= 0)
      return notify('Jumlah kemasan harus bulat positif dan isi kemasan harus positif.')
    const physical = Number(f.packages) * Number(f.contents)
    if (p.unit === 'lembar' && !Number.isInteger(physical))
      return notify('Jumlah lembar harus bulat.')
    if (
      movementType.value === 'transfer' &&
      physical +
        db.value.movements
          .filter(
            (x) =>
              x.type === 'transfer' &&
              x.status === 'Draft' &&
              x.productId === p.id &&
              x.id !== editingMovementId.value,
          )
          .reduce((s, x) => s + x.physical, 0) >
        p.wh
    )
      return notify('Jumlah melebihi stok gudang yang tersedia.')
    const entry = {
      ...f,
      id: Date.now(),
      ref: 'TR-' + Date.now().toString().slice(-7),
      productId: p.id,
      name: p.name,
      variant: p.variant,
      type: movementType.value,
      date: day(),
      physical: movementType.value === 'restock' ? 0 : physical,
      status: 'Draft',
    }
    if (existing) {
      Object.assign(existing, entry, { id: existing.id, ref: existing.ref, date: existing.date })
      cancelMovementEdit()
      notify('Draft transfer berhasil diperbarui.')
      return
    }
    db.value.movements.unshift(entry)
    notify('Barang ditambahkan ke daftar.')
  }
  const actionable = computed(() =>
    movements.value.filter(
      (x) =>
        x.status ===
        (page.value === 'Penerimaan Barang' && role.value === 'Kasir'
          ? 'Dikirim'
          : page.value === 'Pengajuan Restok' && role.value === 'Owner'
            ? 'Menunggu'
            : 'Draft'),
    ),
  )
  function processMovements() {
    if (editingMovementId.value !== null)
      return notify('Simpan atau batalkan edit sebelum mengonfirmasi pengiriman.')
    const rows = actionable.value
    if (!rows.length) return
    if (
      !confirm(
        `Konfirmasi ${rows.length} baris yang memenuhi syarat pada periode terpilih, termasuk halaman lainnya?`,
      )
    )
      return
    for (const r of rows) {
      const p = db.value.products.find((p) => p.id === r.productId)
      if (
        ['receive', 'transfer'].includes(r.type) &&
        (!Number.isFinite(r.physical) ||
          r.physical <= 0 ||
          !p ||
          (p.unit === 'lembar' && !Number.isInteger(r.physical)))
      )
        return notify('Lengkapi jumlah fisik positif. Jumlah lembar harus bulat.')
    }
    const required = {}
    for (const r of rows) {
      if (r.type === 'transfer' && role.value === 'Owner')
        required[r.productId] = (required[r.productId] || 0) + r.physical
    }
    for (const [id, n] of Object.entries(required))
      if (db.value.products.find((p) => p.id === Number(id)).wh < n)
        return notify('Stok gudang tidak mencukupi.')
    const changes = []
    const timestamp = new Date().toISOString()
    for (const row of rows) {
      const base = {
        productId: row.productId,
        reference: row.ref,
        actor: role.value,
        date: timestamp,
        note: row.note || row.supplier || '',
      }
      if (row.type === 'receive') {
        changes.push({
          ...base,
          key: `receive:${row.id}:wh`,
          location: 'wh',
          delta: row.physical,
          type: 'Penerimaan supplier',
        })
      } else if (row.type === 'transfer') {
        const sending = role.value === 'Owner'
        const source = sending ? 'wh' : 'transit'
        const destination = sending ? 'transit' : 'shop'
        changes.push({
          ...base,
          key: `transfer:${row.id}:${source}:out`,
          location: source,
          delta: -row.physical,
          type: sending ? 'Pengiriman' : 'Penerimaan toko',
        })
        changes.push({
          ...base,
          key: `transfer:${row.id}:${destination}:in`,
          location: destination,
          delta: row.physical,
          type: sending ? 'Pengiriman' : 'Penerimaan toko',
        })
      }
    }
    try {
      applyStockChanges(db.value, changes)
    } catch (error) {
      return notify(error.message)
    }
    for (const r of rows) {
      if (r.type === 'receive') {
        r.status = 'Diterima'
      } else if (r.type === 'transfer') {
        if (role.value === 'Owner') {
          r.status = 'Dikirim'
        } else {
          r.status = 'Diterima'
          r.received = day()
        }
      } else if (role.value === 'Kasir') r.status = 'Menunggu'
      else {
        r.status = 'Disetujui'
        db.value.movements.unshift({
          ...r,
          id: Date.now() + Math.random(),
          ref: 'TR-' + Date.now().toString().slice(-7),
          date: day(),
          type: 'transfer',
          status: 'Draft',
          physical: 0,
        })
      }
    }
    notify('Konfirmasi berhasil disimpan.')
  }

  return {
    movement,
    editingMovementId,
    editMovement,
    cancelMovementEdit,
    movementType,
    movements,
    addMovement,
    actionable,
    processMovements,
  }
}
