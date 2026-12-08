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
const { sales, invoice, total, reprint, paymentMethodLabel, money } = usePosContext()
</script>

<template>
  <section class="panel">
    <div class="panel-heading">
      <h2>Daftar penjualan</h2>
      <span>{{ sales.length }} transaksi</span>
    </div>
    <PaginatedTable
      :items="sales"
      :reset-key="[
        paginationPage,
        paginationPeriod,
        paginationFrom,
        paginationTo,
        paginationSearch,
        paginationRole,
      ]"
      label="Riwayat penjualan"
      :initial-page-size="10"
      v-slot="{ rows, start }"
    >
      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Nomor invoice</th>
              <th>Waktu</th>
              <th>Barang</th>
              <th>Pembayaran</th>
              <th class="text-right">Nilai transaksi</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in rows" :key="s.id">
              <td class="text-muted text-caption">{{ s.id }}</td>
              <td>{{ new Date(s.date).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) }}</td>
              <td>{{ s.items.length }} barang</td>
              <td>
                {{ paymentMethodLabel(s.paymentMethod)
                }}<small v-if="s.customer">{{ s.customer.name }}</small>
              </td>
              <td class="text-right">{{ money(s.total) }}</td>
              <td>
                <button class="secondary" @click="reprint(s)">
                  <Icon name="print" :size="16" />Cetak ulang
                </button>
              </td>
            </tr>
            <tr v-if="!sales.length">
              <td colspan="6" class="text-center py-[45px] px-[20px] text-muted leading-[1.9]">
                Belum ada penjualan pada periode ini.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </PaginatedTable>
  </section>
</template>
