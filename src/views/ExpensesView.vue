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
  role,
  expenses,
  spending,
  expense,
  expenseId,
  editExpense,
  saveExpense,
  deleteExpense,
  money,
} = usePosContext()
</script>

<template>
  <section v-if="role === 'Kasir' || expenseId" class="panel form-panel mb-5.5">
    <div class="panel-heading">
      <h2>{{ expenseId ? 'Edit pengeluaran' : 'Catat pengeluaran' }}</h2>
    </div>
    <form class="form inline-form" @submit.prevent="saveExpense">
      <label>Tanggal<input type="date" v-model="expense.date" required /></label
      ><label
        >Kategori<select v-model="expense.category">
          <option>Perlengkapan toko</option>
          <option>Makan</option>
          <option>Lainnya</option>
        </select></label
      ><label>Nominal (Rp)<input type="number" min="1" v-model="expense.amount" required /></label
      ><label>Keterangan<input v-model="expense.note" required /></label
      ><button class="primary">Simpan</button>
    </form>
  </section>
  <section class="panel">
    <div class="panel-heading">
      <h2>Pengeluaran terbaru</h2>
      <strong>{{ money(spending) }}</strong>
    </div>
    <PaginatedTable
      :items="expenses"
      :reset-key="[
        paginationPage,
        paginationPeriod,
        paginationFrom,
        paginationTo,
        paginationSearch,
        paginationRole,
      ]"
      label="Pengeluaran"
      :initial-page-size="10"
      v-slot="{ rows, start }"
    >
      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Kategori</th>
              <th>Keterangan</th>
              <th class="text-right">Nominal</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="e in rows" :key="e.id">
              <td>{{ e.date }}</td>
              <td>{{ e.category }}</td>
              <td>{{ e.note }}</td>
              <td class="text-right">{{ money(e.amount) }}</td>
              <td>
                <button
                  class="icon-button"
                  title="Edit"
                  aria-label="Edit pengeluaran"
                  @click="editExpense(e)"
                >
                  <Icon name="edit" :size="17" /></button
                ><button
                  class="icon-button danger"
                  title="Hapus"
                  aria-label="Hapus pengeluaran"
                  @click="deleteExpense(e)"
                >
                  <Icon name="trash" :size="17" />
                </button>
              </td>
            </tr>
            <tr v-if="!expenses.length">
              <td colspan="5" class="text-center py-[45px] px-[20px] text-muted leading-[1.9]">
                Belum ada pengeluaran pada periode ini.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </PaginatedTable>
  </section>
</template>
