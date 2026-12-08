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
import { computed } from 'vue'
import Icon from '../components/ui/AppIcon.vue'
import { usePosContext } from '../composables/usePosContext'
const { db, role, products, opname, saveOpname, num } = usePosContext()
const auditRows = computed(() =>
  db.value.audit.filter((x) => role.value === 'Owner' || x.location === 'shop'),
)
</script>

<template>
  <section class="panel form-panel mb-5.5">
    <div class="panel-heading"><h2>Hitung fisik persediaan</h2></div>
    <form class="form inline-form" @submit.prevent="saveOpname">
      <label
        >Barang<select v-model="opname.productId" required>
          <option value="">Pilih barang</option>
          <option v-for="p in db.products.filter((x) => !x.inactive)" :value="p.id">
            {{ p.name }}
          </option>
        </select></label
      ><label v-if="role === 'Owner'"
        >Lokasi<select v-model="opname.location">
          <option value="shop">Toko</option>
          <option value="wh">Gudang</option>
        </select></label
      ><label
        >Stok fisik<input
          type="number"
          min="0"
          step="any"
          v-model="opname.physical"
          required /></label
      ><label>Alasan penyesuaian<input v-model="opname.note" required /></label
      ><button class="primary">Simpan penyesuaian</button>
    </form>
  </section>
  <section class="panel">
    <div class="panel-heading"><h2>Riwayat penyesuaian</h2></div>
    <PaginatedTable
      :items="auditRows"
      :reset-key="[
        paginationPage,
        paginationPeriod,
        paginationFrom,
        paginationTo,
        paginationSearch,
        paginationRole,
      ]"
      label="Riwayat penyesuaian"
      :initial-page-size="10"
      v-slot="{ rows, start }"
    >
      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Barang</th>
              <th>Lokasi</th>
              <th>Stok sistem</th>
              <th>Stok fisik</th>
              <th>Selisih</th>
              <th>Catatan</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in rows" :key="a.id">
              <td>{{ a.date }}</td>
              <td>{{ a.name }}</td>
              <td>{{ a.location === 'shop' ? 'Toko' : 'Gudang' }}</td>
              <td>{{ num(a.before) }}</td>
              <td>{{ num(a.after) }}</td>
              <td>{{ num(a.after - a.before) }}</td>
              <td>{{ a.note }}</td>
            </tr>
            <tr v-if="!auditRows.length">
              <td colspan="7" class="text-center py-[45px] px-[20px] text-muted leading-[1.9]">
                Belum ada penyesuaian stok.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </PaginatedTable>
  </section>
</template>
