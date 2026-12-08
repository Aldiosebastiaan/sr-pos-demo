import { ref } from 'vue'
import { applyStockChanges } from '../services/stockLedger.js'

export function useStocktake({ db, role, notify, day }) {
  const opname = ref({ productId: '', location: 'shop', physical: '', note: '' })
  function saveOpname() {
    const f = opname.value,
      p = db.value.products.find((p) => p.id === Number(f.productId)),
      loc = role.value === 'Kasir' ? 'shop' : f.location
    if (!p) return
    if (
      !Number.isFinite(Number(f.physical)) ||
      Number(f.physical) < 0 ||
      String(f.physical).trim() === ''
    )
      return notify('Stok fisik harus angka nol atau positif.')
    if (!f.note.trim()) return notify('Isi alasan penyesuaian stok.')
    if (!['shop', 'wh'].includes(loc)) return notify('Lokasi stok tidak valid.')
    if (p.unit === 'lembar' && !Number.isInteger(Number(f.physical)))
      return notify('Jumlah lembar harus bulat.')
    const before = p[loc]
    const id = crypto.randomUUID()
    const reference = `OP-${id.slice(0, 8).toUpperCase()}`
    try {
      applyStockChanges(db.value, [
        {
          key: `opname:${id}`,
          productId: p.id,
          location: loc,
          delta: Number(f.physical) - before,
          type: 'Penyesuaian',
          reference,
          actor: role.value,
          note: f.note,
        },
      ])
    } catch (error) {
      return notify(error.message)
    }
    db.value.audit.unshift({
      id,
      reference,
      date: day(),
      name: p.name,
      location: loc,
      before,
      after: Number(f.physical),
      note: f.note,
      actor: role.value,
    })
    notify('Penyesuaian stok disimpan beserta riwayat.')
    opname.value.note = ''
  }

  return { opname, saveOpname }
}
