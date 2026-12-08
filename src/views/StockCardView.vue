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
import { usePosContext } from '../composables/usePosContext'
const {
  db,
  role,
  stockProductId,
  stockLocation,
  stockCardProduct,
  stockCardLocation,
  stockCardRows,
  stockCardSummary,
  stockLocations,
  num,
} = usePosContext()
const metrics = computed(() => [
  ['Saldo awal', stockCardSummary.value?.opening],
  ['Stok masuk', stockCardSummary.value?.incoming],
  ['Stok keluar', stockCardSummary.value?.outgoing],
  ['Penyesuaian', stockCardSummary.value?.adjustment],
  ['Saldo akhir', stockCardSummary.value?.closing],
])
const timestamp = (value) =>
  new Date(value).toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
</script>

<template>
  <section class="panel mb-6">
    <div class="panel-heading flex-wrap">
      <div>
        <h2>Kartu stok per barang</h2>
        <p>Telusuri setiap perubahan stok berdasarkan lokasi dan referensi.</p>
      </div>
    </div>
    <div class="grid grid-cols-2 gap-4 px-6 pb-6 max-[640px]:grid-cols-1">
      <label class="flex min-w-0 flex-col gap-2 text-label font-medium"
        >Barang<select v-model="stockProductId" aria-label="Barang kartu stok">
          <option v-for="product in db.products" :key="product.id" :value="product.id">
            {{ product.code }} · {{ product.name }} {{ product.variant
            }}{{ product.inactive ? ' (Nonaktif)' : '' }}
          </option>
        </select></label
      >
      <label v-if="role === 'Owner'" class="flex min-w-0 flex-col gap-2 text-label font-medium"
        >Lokasi<select v-model="stockLocation" aria-label="Lokasi kartu stok">
          <option v-for="(label, key) in stockLocations" :key="key" :value="key">
            {{ label }}
          </option>
        </select></label
      >
      <div v-else class="flex flex-col gap-2 text-label">
        <span>Lokasi</span><strong class="py-3">Toko</strong>
      </div>
    </div>
  </section>
  <div class="mb-6 grid grid-cols-5 gap-3 max-[1100px]:grid-cols-3 max-[640px]:grid-cols-2">
    <article v-for="[label, value] in metrics" :key="label" class="stat-card min-w-0 p-4">
      <p class="text-label">{{ label }}</p>
      <strong class="mt-3 block text-[24px]">{{ value == null ? '—' : num(value) }}</strong><span
        class="text-caption text-muted"
        >{{ stockCardProduct?.unit || '—' }}</span
      >
    </article>
  </div>
  <section class="panel">
    <div class="panel-heading flex-wrap">
      <div>
        <h2>{{ stockCardProduct?.name || 'Pilih barang' }}</h2>
        <p>{{ stockCardProduct?.variant }} · {{ stockLocations[stockCardLocation] }}</p>
      </div>
      <span class="text-label"
        >Stok saat ini:
        <strong
          >{{ num(stockCardProduct?.[stockCardLocation] || 0) }}
          {{ stockCardProduct?.unit }}</strong
        ></span
      >
    </div>
    <PaginatedTable
      :items="stockCardRows"
      :reset-key="[
        paginationPage,
        paginationPeriod,
        paginationFrom,
        paginationTo,
        paginationSearch,
        paginationRole,
        stockProductId,
        stockLocation,
      ]"
      label="Kartu stok"
      :initial-page-size="10"
      v-slot="{ rows, start }"
    >
      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Waktu</th>
              <th>Referensi</th>
              <th>Jenis mutasi</th>
              <th class="text-right">Masuk</th>
              <th class="text-right">Keluar</th>
              <th class="text-right">Penyesuaian</th>
              <th class="text-right">Saldo akhir</th>
              <th>Pelaku</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in rows" :key="entry.id">
              <td>{{ timestamp(entry.date) }}</td>
              <td>{{ entry.reference }}</td>
              <td>{{ entry.type }}</td>
              <td class="text-right">{{ entry.incoming ? num(entry.incoming) : '—' }}</td>
              <td class="text-right">{{ entry.outgoing ? num(entry.outgoing) : '—' }}</td>
              <td class="text-right">
                {{
                  entry.type === 'Penyesuaian'
                    ? (entry.adjustment > 0 ? '+' : '') + num(entry.adjustment)
                    : '—'
                }}
              </td>
              <td class="text-right font-semibold">
                {{ num(entry.balance) }} <small>{{ entry.unit }}</small>
              </td>
              <td>{{ entry.actor }}</td>
              <td>{{ entry.note || '—' }}</td>
            </tr>
            <tr v-if="!stockCardRows.length">
              <td colspan="9" class="px-5 py-10 text-center text-muted">
                Tidak ada mutasi pada periode ini.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </PaginatedTable>
    <p class="px-6 py-4 text-caption text-muted">
      Saldo awal memakai stok saat pencatatan kartu stok dimulai. Riwayat sebelum itu tidak
      direkonstruksi.
    </p>
  </section>
</template>
