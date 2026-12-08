<script setup>
import { computed } from 'vue'
import PaginatedTable from '../components/ui/PaginatedTable.vue'
const { page, period, from, to, role } = usePosContext()
import { paymentMethodLabel } from '../utils/paymentMethods.js'
import Icon from '../components/ui/AppIcon.vue'
import { usePosContext } from '../composables/usePosContext'
const {
  paymentForm,
  paymentKasbon,
  openKasbonPayments,
  closeKasbonPayments,
  saveKasbonPayment,
  search,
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
  money,
} = usePosContext()
const displayDate = (value) =>
  new Date(value + 'T00:00:00+07:00').toLocaleDateString('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
const paymentRows = computed(() => {
  const entry = paymentKasbon.value
  if (!entry) return []
  return [
    ...(entry.openingPaidAmount > 0
      ? [
          {
            id: 'opening',
            opening: true,
            amount: entry.openingPaidAmount,
            note: 'Pembayaran sebelum fitur riwayat cicilan tersedia',
          },
        ]
      : []),
    ...[...entry.payments].sort(
      (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
    ),
  ]
})
</script>

<template>
  <div class="mb-6 grid grid-cols-3 gap-4 max-[640px]:grid-cols-1">
    <article
      v-for="[label, value] in [
        ['Total kasbon', kasbonSummary.amount],
        ['Sudah dibayar', kasbonSummary.paid],
        ['Sisa kasbon', kasbonSummary.remaining],
      ]"
      :key="label"
      class="stat-card p-5"
    >
      <p class="text-label">{{ label }}</p>
      <strong class="mt-3 block text-[24px]">{{ money(value) }}</strong>
      <p class="mt-2 text-caption text-muted">Sesuai periode dan pencarian aktif</p>
    </article>
  </div>
  <section class="panel mb-6">
    <div class="panel-heading">
      <div>
        <h2>{{ editingKasbonId ? 'Edit kasbon pelanggan' : 'Catat kasbon pelanggan' }}</h2>
        <p>
          {{
            kasbonForm.sourceSaleId
              ? 'KasBon dari POS. Nominal dan pelanggan mengikuti nota; pembayaran dicatat melalui Bayar cicilan.'
              : 'Catat nominal dan pembayaran pelanggan secara manual.'
          }}
        </p>
      </div>
    </div>
    <form class="form" @submit.prevent="saveKasbon">
      <div class="grid grid-cols-3 gap-4 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1">
        <label
          >Tanggal kasbon<input
            v-model="kasbonForm.date"
            :disabled="!!kasbonForm.sourceSaleId"
            type="date"
            required
        /></label>
        <label
          >Nama pelanggan<input
            v-model="kasbonForm.customer"
            :disabled="!!kasbonForm.sourceSaleId"
            list="kasbon-customers"
            placeholder="Nama pelanggan"
            required /><datalist id="kasbon-customers">
            <option
              v-for="customer in kasbonCustomers"
              :key="customer"
              :value="customer"
            /></datalist
        ></label>
        <label
          >Kontak pelanggan (opsional)<input
            v-model="kasbonForm.contact"
            type="tel"
            placeholder="Nomor HP / WA"
        /></label>
        <label
          >Nominal kasbon (Rp)<input
            v-model.number="kasbonForm.amount"
            :disabled="!!kasbonForm.sourceSaleId"
            type="number"
            min="1"
            step="1"
            required
            placeholder="0"
        /></label>
        <label
          >Sudah dibayar (Rp)<input
            v-model.number="kasbonForm.paidAmount"
            :disabled="!!editingKasbonId"
            type="number"
            min="0"
            :step="kasbonForm.sourceSaleId ? 'any' : 1"
            :max="kasbonForm.amount || undefined"
            required
        /></label>
        <label v-if="!editingKasbonId && kasbonForm.paidAmount > 0"
          >Metode pembayaran awal<select v-model="kasbonForm.initialPaymentMethod">
            <option value="cash">Tunai</option>
            <option value="transfer">Transfer</option>
            <option value="qris">QRIS</option>
          </select></label
        >
        <label
          >Jatuh tempo (opsional)<input
            v-model="kasbonForm.dueDate"
            type="date"
            :min="kasbonForm.date"
        /></label>
        <label
          >Referensi nota (opsional)<input
            v-model="kasbonForm.invoiceRef"
            :disabled="!!kasbonForm.sourceSaleId"
            placeholder="Nomor nota terkait"
        /></label>
        <label class="col-span-2 max-[640px]:col-span-1"
          >Keterangan (opsional)<input
            v-model="kasbonForm.note"
            placeholder="Keperluan atau catatan kasbon"
        /></label>
      </div>
      <div class="flex flex-wrap gap-3">
        <button class="primary">
          <Icon :name="editingKasbonId ? 'check' : 'plus'" :size="18" />{{
            editingKasbonId ? 'Simpan perubahan' : 'Simpan kasbon'
          }}</button
        ><button v-if="editingKasbonId" type="button" class="secondary" @click="cancelKasbonEdit">
          Batal
        </button>
      </div>
    </form>
  </section>
  <section v-if="paymentKasbon" class="panel mb-6" aria-label="Pembayaran dan riwayat cicilan">
    <div class="panel-heading">
      <div>
        <h2>Cicilan — {{ paymentKasbon.customer }}</h2>
        <p>
          {{ paymentKasbon.reference }} · Sisa utang
          {{ money(paymentKasbon.amount - paymentKasbon.paidAmount) }}
        </p>
      </div>
      <button class="secondary" @click="closeKasbonPayments">Tutup</button>
    </div>
    <form
      v-if="paymentKasbon.paidAmount < paymentKasbon.amount"
      class="form"
      @submit.prevent="saveKasbonPayment"
    >
      <div class="grid grid-cols-2 gap-4 max-[640px]:grid-cols-1">
        <label
          >Tanggal pembayaran<input
            v-model="paymentForm.date"
            type="date"
            :min="paymentKasbon.date"
            required
        /></label>
        <label
          >Nominal cicilan (Rp)<input
            v-model.number="paymentForm.amount"
            type="number"
            min="0.01"
            step="any"
            :max="paymentKasbon.amount - paymentKasbon.paidAmount"
            required
        /></label>
        <label
          >Metode pembayaran<select v-model="paymentForm.method">
            <option value="cash">Tunai</option>
            <option value="transfer">Transfer</option>
            <option value="qris">QRIS</option>
          </select></label
        >
        <label
          >Keterangan (opsional)<input v-model="paymentForm.note" placeholder="Catatan pembayaran"
        /></label>
      </div>
      <button class="primary"><Icon name="wallet" :size="18" />Simpan pembayaran</button>
    </form>
    <p v-else class="px-6 py-4 font-semibold text-primary">KasBon sudah Lunas.</p>
    <PaginatedTable
      :items="paymentRows"
      :reset-key="paymentKasbon.id"
      label="Riwayat cicilan"
      :initial-page-size="10"
      v-slot="{ rows, start }"
    >
      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th class="text-right">Nominal</th>
              <th>Metode</th>
              <th>Dicatat oleh</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="payment in rows" :key="payment.id">
              <td>{{ payment.opening ? 'Saldo pembayaran lama' : displayDate(payment.date) }}</td>
              <td class="text-right">{{ money(payment.amount) }}</td>
              <td>{{ payment.opening ? '—' : paymentMethodLabel(payment.method) }}</td>
              <td>{{ payment.createdBy || '—' }}</td>
              <td>{{ payment.note || '—' }}</td>
            </tr>
            <tr v-if="!paymentKasbon.payments.length && !paymentKasbon.openingPaidAmount">
              <td colspan="5" class="px-5 py-6 text-center text-muted">Belum ada pembayaran.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </PaginatedTable>
  </section>
  <section class="panel">
    <div class="panel-heading flex-wrap">
      <div>
        <h2>Daftar KasBon</h2>
        <p>{{ kasbons.length }} catatan pada periode terpilih</p>
      </div>
      <label class="search-label flex items-center gap-2.5 text-label max-[640px]:flex-wrap"
        >Cari pelanggan:<span class="search"
          ><Icon name="search" :size="18" /><input
            v-model="search"
            placeholder="Cari pelanggan atau referensi" /></span
      ></label>
    </div>
    <PaginatedTable
      :items="kasbons"
      :reset-key="[page, period, from, to, search, role]"
      label="Daftar KasBon"
      :initial-page-size="10"
      v-slot="{ rows, start }"
    >
      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Tanggal / Referensi</th>
              <th>Pelanggan</th>
              <th class="text-right">Nominal kasbon</th>
              <th class="text-right">Sudah dibayar</th>
              <th class="text-right">Sisa kasbon</th>
              <th>Jatuh tempo</th>
              <th>Status</th>
              <th>Referensi nota</th>
              <th>Keterangan</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in kasbons" :key="entry.id">
              <td>
                {{ displayDate(entry.date) }}<small>{{ entry.reference }}</small>
              </td>
              <td>
                <strong>{{ entry.customer }}</strong><small v-if="entry.contact">{{
                  entry.contact
                }}</small>
              </td>
              <td class="text-right">{{ money(entry.amount) }}</td>
              <td class="text-right">{{ money(entry.paidAmount) }}</td>
              <td class="text-right font-semibold">{{ money(entry.amount - entry.paidAmount) }}</td>
              <td>{{ entry.dueDate ? displayDate(entry.dueDate) : '—' }}</td>
              <td>
                <span
                  :class="['badge', entry.amount === entry.paidAmount ? 'success' : 'warning']"
                  >{{ kasbonStatus(entry) }}</span
                >
              </td>
              <td>{{ entry.invoiceRef || '—' }}</td>
              <td>{{ entry.note || '—' }}</td>
              <td>
                <button class="secondary mb-2 whitespace-nowrap" @click="openKasbonPayments(entry)">
                  <Icon name="wallet" :size="18" />{{
                    entry.paidAmount === entry.amount ? 'Riwayat cicilan' : 'Bayar / Riwayat'
                  }}
                </button>
                <button
                  class="icon-button"
                  :aria-label="'Edit kasbon ' + entry.customer"
                  title="Edit kasbon"
                  @click="editKasbon(entry)"
                >
                  <Icon name="edit" :size="18" /></button
                ><button
                  class="icon-button danger"
                  :disabled="!!entry.sourceSaleId"
                  :aria-label="'Hapus kasbon ' + entry.customer"
                  :title="
                    entry.sourceSaleId
                      ? 'KasBon POS terkait nota. Catat pembayaran melalui Bayar cicilan.'
                      : 'Hapus kasbon'
                  "
                  @click="deleteKasbon(entry)"
                >
                  <Icon name="trash" :size="18" />
                </button>
              </td>
            </tr>
            <tr v-if="!kasbons.length">
              <td colspan="10" class="px-5 py-10 text-center text-muted">
                Belum ada kasbon yang sesuai periode dan pencarian.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </PaginatedTable>
    <p class="px-6 py-4 text-caption text-muted">
      KasBon dari POS terhubung ke nota penjualan. Perubahan pembayaran tidak membuat penjualan baru
      atau mengubah stok.
    </p>
  </section>
</template>
