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
const { role, page, search, products, openProduct, removeProduct, openStockCard, money, num } =
  usePosContext()
</script>

<template>
  <section class="panel">
    <div class="panel-heading">
      <div>
        <h2>
          {{
            page === 'Master Barang' ? 'Jumlah Barang : ' + products.length : 'Daftar persediaan'
          }}
        </h2>
        <p>
          {{
            page === 'Master Barang'
              ? 'Katalog barang dan harga jual'
              : 'Ketersediaan aktual menurut lokasi penyimpanan'
          }}
        </p>
      </div>
      <label
        class="search-label flex items-center gap-2.5 text-label whitespace-nowrap max-[640.01px]:flex-wrap"
        >Cari Barang:
        <span class="search"
          ><Icon name="search" :size="18" /><input
            v-model="search"
            placeholder="Cari kode atau nama barang" /></span
      ></label>
    </div>
    <PaginatedTable
      :items="products"
      :reset-key="[
        paginationPage,
        paginationPeriod,
        paginationFrom,
        paginationTo,
        paginationSearch,
        paginationRole,
      ]"
      label="Persediaan dan master barang"
      :initial-page-size="10"
      v-slot="{ rows, start }"
    >
      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama barang</th>
              <th>Satuan stok</th>
              <template v-if="page === 'Persediaan'"
                ><th v-if="role === 'Owner'" class="text-right">Gudang</th>
                <th class="text-right">Toko</th>
                <th v-if="role === 'Owner'" class="text-right">Transit</th>
                <th>Status</th>
                <th>Aksi</th></template
              ><template v-else
                ><th>Dasar harga</th>
                <th class="text-right">Harga eceran</th>
                <th class="text-right">Harga grosir</th>
                <th>Aksi</th></template
              >
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in rows" :key="p.id">
              <td class="text-muted text-caption">{{ p.code }}</td>
              <td>
                <strong>{{ p.name }}</strong><small>{{ p.variant }}</small>
                <small v-if="page === 'Master Barang' && p.invoiceName"
                  >Nama pada Nota: {{ p.invoiceName }}</small
                >
              </td>
              <td>{{ p.unit }}</td>
              <template v-if="page === 'Persediaan'"
                ><td v-if="role === 'Owner'" class="text-right">{{ num(p.wh) }}</td>
                <td class="text-right">{{ num(p.shop) }}</td>
                <td v-if="role === 'Owner'" class="text-right">{{ num(p.transit) }}</td>
                <td>
                  <span :class="['badge', p.shop < p.min ? 'warning' : 'success']">{{
                    p.shop < p.min ? 'Stok rendah' : 'Tersedia'
                  }}</span>
                </td>
                <td>
                  <button class="secondary" @click="openStockCard(p)">
                    <Icon name="history" :size="16" />Kartu stok
                  </button>
                </td></template
              ><template v-else
                ><td>{{ p.basis }}</td>
                <td class="text-right">{{ money(p.price) }}</td>
                <td class="text-right">
                  {{ p.wholesalePrice == null ? 'Belum diatur' : money(p.wholesalePrice) }}
                </td>
                <td>
                  <button
                    class="icon-button"
                    :aria-label="'Edit ' + p.name"
                    title="Edit"
                    @click="openProduct(p)"
                  >
                    <Icon name="edit" :size="17" /></button
                  ><button
                    class="icon-button danger"
                    :aria-label="'Hapus ' + p.name"
                    title="Hapus"
                    @click="removeProduct(p)"
                  >
                    <Icon name="trash" :size="17" />
                  </button></td
              ></template>
            </tr>
            <tr v-if="!products.length">
              <td colspan="8" class="text-center py-[45px] px-[20px] text-muted leading-[1.9]">
                Barang tidak ditemukan.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </PaginatedTable>
    <div class="table-footer flex justify-between py-[16px] px-[23px] text-muted text-caption">
      Menampilkan {{ products.length }} barang<span
        >Stok dicatat sesuai satuan masing-masing barang</span
      >
    </div>
  </section>
</template>
