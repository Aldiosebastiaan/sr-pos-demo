<script setup>
import PaginatedTable from '../components/ui/PaginatedTable.vue'
const {
  page: paginationPage,
  period: paginationPeriod,
  from: paginationFrom,
  to: paginationTo,
  search: paginationSearch,
  role: paginationRole,
} = usePosContext()
import Icon from '../components/ui/AppIcon.vue'
import { usePosContext } from '../composables/usePosContext'
const {
  confirm,
  db,
  role,
  page,
  search,
  products,
  total,
  movement,
  editingMovementId,
  editMovement,
  cancelMovementEdit,
  movementType,
  movements,
  addMovement,
  actionable,
  processMovements,
} = usePosContext()

function productVariant(item) {
  return (
    db.value.products.find((product) => product.id === item.productId)?.variant ||
    item.variant ||
    ''
  )
}
</script>

<template>
  <section
    v-if="
      !(page === 'Penerimaan Barang' && role === 'Kasir') &&
      !(page === 'Pengajuan Restok' && role === 'Owner')
    "
    class="panel form-panel mb-5.5"
  >
    <div class="panel-heading">
      <h2>{{ editingMovementId !== null ? 'Edit draft transfer' : 'Tambah barang ke daftar' }}</h2>
      <label
        class="search-label flex items-center gap-2.5 text-label whitespace-nowrap max-[640.01px]:flex-wrap"
        >Cari Barang:
        <span class="search"
          ><Icon name="search" :size="17" /><input
            v-model="search"
            placeholder="Cari kode atau nama barang" /></span
      ></label>
    </div>
    <form class="form inline-form" @submit.prevent="addMovement">
      <label v-if="movementType === 'receive'"
        >Supplier<input v-model="movement.supplier" required placeholder="Nama supplier" /></label
      ><label
        >Barang<select v-model="movement.productId" required>
          <option value="">Pilih barang</option>
          <option v-for="p in products" :value="p.id">
            {{ p.name }}{{ p.variant ? ' · ' + p.variant : '' }}
          </option>
        </select></label
      ><label
        >Jumlah
        {{
          db.products.find((x) => x.id === Number(movement.productId))?.code.startsWith('DK')
            ? '(ball)'
            : '(pack)'
        }}<input type="number" v-model="movement.packages" min="1" step="1" required /></label
      ><label v-if="movementType !== 'restock'"
        >Isi per kemasan<input
          type="number"
          min="0.001"
          step="any"
          v-model="movement.contents"
          required /></label
      ><label v-if="movementType !== 'restock'"
        >Berat total (kg)<input type="number" min="0" step="any" v-model="movement.kg" /></label
      ><button class="primary">
        {{ editingMovementId !== null ? 'Simpan perubahan' : 'Tambah +' }}
      </button>
      <button
        v-if="editingMovementId !== null"
        type="button"
        class="secondary"
        @click="cancelMovementEdit"
      >
        Batal
      </button>
    </form>
  </section>
  <section class="panel">
    <div class="panel-heading">
      <h2>
        {{
          page === 'Transfer ke toko'
            ? 'Daftar Transfer'
            : page === 'Pengajuan Restok'
              ? 'Daftar Pengajuan Restok'
              : role === 'Kasir'
                ? 'Daftar Penerimaan'
                : 'Daftar Barang'
        }}
      </h2>
      <span>{{ movements.length }} catatan</span>
    </div>
    <PaginatedTable
      :items="movements"
      :reset-key="[
        paginationPage,
        paginationPeriod,
        paginationFrom,
        paginationTo,
        paginationSearch,
        paginationRole,
      ]"
      label="Pergerakan barang"
      :initial-page-size="10"
      v-slot="{ rows, start }"
    >
      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Referensi / Tanggal</th>
              <th>Barang</th>
              <th>Pack</th>
              <th>Ball</th>
              <th>Isi / kemasan</th>
              <th>Lembar / satuan</th>
              <th>Kg</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in rows" :key="r.id">
              <td class="text-muted text-caption">
                {{ r.ref }}<small>{{ r.date }}</small>
              </td>
              <td>
                {{ r.name }}
                <small
                  v-if="
                    ['Pengajuan Restok', 'Transfer ke toko'].includes(page) && productVariant(r)
                  "
                  >{{ productVariant(r) }}</small
                >
              </td>
              <td>
                {{
                  db.products.find((x) => x.id === r.productId)?.code.startsWith('DK')
                    ? '—'
                    : r.packages
                }}
              </td>
              <td>
                {{
                  db.products.find((x) => x.id === r.productId)?.code.startsWith('DK')
                    ? r.packages
                    : '—'
                }}
              </td>
              <td>{{ r.type === 'restock' ? '—' : r.contents }}</td>
              <td>
                <input
                  v-if="r.type === 'transfer' && r.status === 'Draft' && role === 'Owner'"
                  class="quantity-input w-[80px] min-h-[34px] p-1.5"
                  type="number"
                  min="0"
                  v-model.number="r.physical"
                  :aria-label="'Jumlah fisik ' + r.name"
                /><span v-else>{{ r.physical || '—' }}</span>
              </td>
              <td>{{ r.kg || '—' }}</td>
              <td>
                <span :class="['badge', r.status === 'Diterima' ? 'success' : 'warning']">{{
                  r.status
                }}</span>
              </td>
              <td>
                <button
                  v-if="page === 'Transfer ke toko' && role === 'Owner' && r.status === 'Draft'"
                  class="icon-button"
                  title="Edit draft transfer"
                  :aria-label="'Edit transfer ' + r.name"
                  @click="editMovement(r)"
                >
                  <Icon name="edit" :size="17" />
                </button>
                <button
                  v-if="r.status === 'Draft'"
                  class="icon-button danger"
                  title="Hapus"
                  aria-label="Hapus draft"
                  @click="
                    confirm('Hapus draft ' + r.name + '?') &&
                    (db.movements = db.movements.filter((x) => x.id !== r.id))
                  "
                >
                  <Icon name="trash" :size="17" />
                </button>
              </td>
            </tr>
            <tr v-if="!movements.length">
              <td colspan="9" class="text-center py-[45px] px-[20px] text-muted leading-[1.9]">
                Belum ada catatan pada periode ini.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </PaginatedTable>
    <p class="px-6 pt-3 text-caption text-muted">
      Konfirmasi memproses {{ actionable.length }} baris yang memenuhi syarat di seluruh halaman
      pada periode terpilih.
    </p>
    <div class="mt-[18px] flex justify-end px-[23px] pb-[23px]">
      <button
        class="primary"
        :disabled="
          editingMovementId !== null ||
          !actionable.length ||
          actionable.some((x) => x.type === 'transfer' && x.status === 'Draft' && x.physical <= 0)
        "
        @click="processMovements"
      >
        {{
          page === 'Transfer ke toko'
            ? 'Konfirmasi Pengiriman'
            : page === 'Pengajuan Restok'
              ? role === 'Owner'
                ? 'Setujui'
                : 'Kirim Pengajuan'
              : role === 'Owner'
                ? 'Konfirmasi Penerimaan'
                : 'Konfirmasi Terima Barang'
        }}
      </button>
    </div>
  </section>
</template>
