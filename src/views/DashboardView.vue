<script setup>
import PaginatedTable from '../components/ui/PaginatedTable.vue'
const { from, to, search, role } = usePosContext()
import { computed } from 'vue'
import { buildDailyReports, reportDateKey } from '../utils/dailyReports.js'
import Icon from '../components/ui/AppIcon.vue'
import { usePosContext } from '../composables/usePosContext'
const {
  db,
  day,
  page,
  period,
  navigate,
  products,
  sales,
  expenses,
  revenue,
  spending,
  low,
  cart,
  qty,
  total,
  movements,
  exportReport,
  paymentMethodLabel,
  money,
  num,
} = usePosContext()
const pendingRestocks = computed(
  () =>
    db.value.movements.filter((item) => item.type === 'restock' && item.status === 'Menunggu')
      .length,
)
const pendingTransfers = computed(
  () =>
    db.value.movements.filter((item) => item.type === 'transfer' && item.status === 'Draft').length,
)
const sentTransfers = computed(
  () =>
    db.value.movements.filter((item) => item.type === 'transfer' && item.status === 'Dikirim')
      .length,
)
const catalogCount = computed(() => db.value.products.filter((item) => !item.inactive).length)
const reportItems = computed(() => [
  ...sales.value.flatMap((sale) =>
    sale.items.map((item, index) => ({
      id: `sale:${sale.id}:${index}`,
      date: reportDateKey(sale.date),
      reference: sale.id,
      category: 'Penjualan',
      note: item.name,
      sheetQty: item.sheetQty ?? (item.stockUnit === 'lembar' ? item.stockQty : null),
      qty: item.qty,
      price: item.price,
      payment: paymentMethodLabel(sale.paymentMethod),
      income: item.total,
    })),
  ),
  ...expenses.value.map((entry) => ({
    id: `expense:${entry.id}`,
    date: entry.date,
    category: entry.category,
    note: entry.note,
    expense: entry.amount,
  })),
])
const dailyReports = computed(() =>
  buildDailyReports(reportItems.value, {
    period: period.value,
    from: from.value,
    to: to.value,
    today: day(),
  }),
)
const dailyLabel = (date) =>
  new Date(date + 'T00:00:00+07:00').toLocaleDateString('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
</script>

<template>
  <template v-if="page === 'Dashboard'">
    <section class="dashboard-hero" aria-labelledby="welcome-title">
      <div
        class="hero-heading flex justify-between items-start gap-5 relative max-[640.01px]:flex-col max-[640.01px]:gap-3"
      >
        <div>
          <h2 id="welcome-title">Selamat datang kembali, Owner</h2>
          <p>Perkembangan usaha dan aktivitas toko dalam satu tampilan.</p>
        </div>
        <span
          class="hero-period rounded-[6px] py-[7px] px-[12px] [background:var(--color-inverse-soft)] text-label whitespace-nowrap"
          >{{ period }}</span
        >
      </div>
      <div class="hero-stats">
        <article>
          <span><Icon name="cart" :size="28" />Total penjualan</span
          ><strong>{{ money(revenue) }}</strong
          ><small>{{ sales.length }} transaksi tercatat</small>
        </article>
        <article>
          <span><Icon name="wallet" :size="28" />Total pengeluaran</span
          ><strong>{{ money(spending) }}</strong
          ><small>{{ expenses.length }} pengeluaran tercatat</small>
        </article>
        <article>
          <span><Icon name="trend" :size="28" />Pemasukan</span
          ><strong>{{ money(revenue - spending) }}</strong
          ><small>Penjualan dikurangi pengeluaran</small>
        </article>
      </div>
    </section>
    <div class="stats operational-stats">
      <article class="stat-card">
        <Icon name="box" :size="28" /><strong>{{ catalogCount }}</strong>
        <h3>Jenis barang</h3>
        <p>Barang aktif dalam katalog</p>
        <button @click="navigate('Master Barang')">
          Kelola barang <Icon name="arrow" :size="15" />
        </button>
      </article>
      <article class="stat-card">
        <Icon name="transfer" :size="28" /><strong>{{ sentTransfers }}</strong>
        <h3>Transfer dalam perjalanan</h3>
        <p>Pengiriman berstatus Dikirim</p>
        <button @click="navigate('Transfer ke toko')">
          Lihat transfer <Icon name="arrow" :size="15" />
        </button>
      </article>
      <article class="stat-card">
        <Icon name="restock" :size="28" /><strong>{{ low.length }}</strong>
        <h3>Stok menipis</h3>
        <p>Barang di bawah batas minimum</p>
        <button @click="navigate('Persediaan')">
          Periksa stok <Icon name="arrow" :size="15" />
        </button>
      </article>
      <article class="stat-card">
        <Icon name="check" :size="28" /><strong>{{ pendingRestocks }}</strong>
        <h3>Pengajuan menunggu</h3>
        <p>Pengajuan restok perlu ditinjau</p>
        <button @click="navigate('Pengajuan Restok')">
          Tinjau pengajuan <Icon name="arrow" :size="15" />
        </button>
      </article>
    </div>
  </template>
  <div v-else class="stats">
    <article class="stat-card">
      <div
        class="stat-label flex items-center justify-between text-label text-muted mb-[13px] gap-2.5 max-[640.01px]:text-caption max-[640.01px]:gap-[5px]"
      >
        Total penjualan <span class="stat-icon teal"><Icon name="cart" /></span>
      </div>
      <strong>{{ money(revenue) }}</strong>
      <div
        class="stat-foot mt-3.5 text-caption text-muted flex items-center gap-1.5 max-[640.01px]:text-micro max-[640.01px]:min-h-[21px]"
      >
        {{ sales.length }} transaksi dalam periode ini
      </div>
    </article>
    <article class="stat-card">
      <div
        class="stat-label flex items-center justify-between text-label text-muted mb-[13px] gap-2.5 max-[640.01px]:text-caption max-[640.01px]:gap-[5px]"
      >
        Total pengeluaran <span class="stat-icon peach"><Icon name="wallet" /></span>
      </div>
      <strong>{{ money(spending) }}</strong>
      <div
        class="stat-foot mt-3.5 text-caption text-muted flex items-center gap-1.5 max-[640.01px]:text-micro max-[640.01px]:min-h-[21px]"
      >
        {{ expenses.length }} pengeluaran tercatat
      </div>
    </article>
    <article class="stat-card">
      <div
        class="stat-label flex items-center justify-between text-label text-muted mb-[13px] gap-2.5 max-[640.01px]:text-caption max-[640.01px]:gap-[5px]"
      >
        {{ page === 'Laporan' ? 'Pemasukan' : 'Persediaan toko' }}
        <span class="stat-icon lavender"
          ><Icon :name="page === 'Laporan' ? 'trend' : 'box'"
        /></span>
      </div>
      <strong>{{
        page === 'Laporan'
          ? money(revenue - spending)
          : num(db.products.filter((x) => !x.inactive).length) + ' jenis barang'
      }}</strong>
      <div
        class="stat-foot mt-3.5 text-caption text-muted flex items-center gap-1.5 max-[640.01px]:text-micro max-[640.01px]:min-h-[21px]"
      >
        {{ page === 'Laporan' ? 'Penjualan dikurangi pengeluaran' : 'Tersedia di katalog barang' }}
      </div>
    </article>
    <article v-if="page === 'Dashboard'" class="stat-card">
      <div
        class="stat-label flex items-center justify-between text-label text-muted mb-[13px] gap-2.5 max-[640.01px]:text-caption max-[640.01px]:gap-[5px]"
      >
        Stok perlu perhatian <span class="stat-icon yellow"><Icon name="restock" /></span>
      </div>
      <strong>{{ low.length }} <small>barang</small></strong>
      <div
        class="stat-foot mt-3.5 text-caption text-muted flex items-center gap-1.5 max-[640.01px]:text-micro max-[640.01px]:min-h-[21px]"
      >
        Di bawah batas minimum
      </div>
    </article>
  </div>
  <template v-if="page === 'Dashboard'">
    <div
      class="dashboard-grid grid grid-cols-[minmax(0,_1.85fr)_minmax(270px,_1fr)] gap-5.5 mb-6 max-[1200.01px]:gap-4 max-[1200.01px]:grid-cols-[minmax(0,_1.65fr)_minmax(250px,_1fr)] max-[900.01px]:grid-cols-[1fr] max-[640.01px]:mb-4.5"
    >
      <section class="panel sales-panel">
        <div class="panel-heading">
          <div>
            <h2>Ringkasan penjualan</h2>
            <p>Pergerakan transaksi pada periode terpilih</p>
          </div>
          <span
            class="inline-flex shrink-0 items-center rounded-md bg-brand px-3 py-1.5 text-label font-medium text-on-brand"
            >Penjualan</span
          >
        </div>
        <div class="h-[205px] flex py-[12px] px-[25px] gap-[15px]" v-if="sales.length">
          <div class="chart-axis flex flex-col justify-between text-muted text-micro">
            <span>{{ money(revenue) }}</span><span>{{ money(revenue / 2) }}</span
            ><span>Rp 0</span>
          </div>
          <div
            class="bars flex items-end gap-2 [flex:1] [border-bottom:1px_solid_var(--color-border-soft)]"
          >
            <div
              v-for="(s, i) in sales.slice().reverse()"
              :key="s.id"
              :style="{ height: Math.max(8, (s.total / revenue) * 100) + '%' }"
              :title="money(s.total)"
            ></div>
          </div>
        </div>
        <div
          v-else
          class="chart-empty h-[205px] relative flex flex-col items-center justify-center gap-[9px]"
        >
          <div
            class="empty-chart-lines absolute [inset:15px_25px] flex flex-col [justify-content:space-around] pointer-events-none"
          >
            <span></span><span></span><span></span>
          </div>
          <Icon name="report" :size="30" /><strong>Hari baru, peluang baru</strong>
          <p>Grafik akan terisi saat penjualan pertama tercatat.</p>
        </div>
        <div
          class="chart-bottom [border-top:1px_solid_var(--color-border-soft)] flex justify-between text-muted text-micro my-[0] mx-[24px] py-[14px] px-[0]"
        >
          <span>{{ period }}</span><span>{{ sales.length }} transaksi tercatat</span>
        </div>
      </section>
      <section class="panel dashboard-shortcuts flex flex-col">
        <div class="panel-heading">
          <div>
            <h2>Akses cepat</h2>
            <p>Pekerjaan harian, selangkah lebih dekat</p>
          </div>
        </div>
        <div class="shortcut-grid">
          <button @click="navigate('Master Barang')">
            <Icon name="box" :size="28" /><strong>Master Barang</strong
            ><small>Kelola katalog barang</small><Icon name="arrow" :size="16" />
          </button>
          <button @click="navigate('Penerimaan Barang')">
            <Icon name="receive" :size="28" /><strong>Penerimaan</strong
            ><small>Catat barang dari supplier</small><Icon name="arrow" :size="16" />
          </button>
          <button @click="navigate('Transfer ke toko')">
            <Icon name="transfer" :size="28" /><strong>Transfer ke toko</strong
            ><small>Siapkan pengiriman barang</small><Icon name="arrow" :size="16" />
          </button>
          <button @click="navigate('Laporan')">
            <Icon name="report" :size="28" /><strong>Laporan</strong
            ><small>Tinjau keuangan usaha</small><Icon name="arrow" :size="16" />
          </button>
        </div>
      </section>
    </div>
    <div
      class="dashboard-grid lower grid grid-cols-[minmax(0,_1.85fr)_minmax(270px,_1fr)] gap-5.5 mb-6 max-[1200.01px]:gap-4 max-[1200.01px]:grid-cols-[minmax(0,_1.65fr)_minmax(250px,_1fr)] max-[900.01px]:grid-cols-[1fr] max-[640.01px]:mb-4.5 mb-0"
    >
      <section class="panel">
        <div class="panel-heading">
          <div>
            <h2>
              Stok menipis
              <span
                class="count-badge text-caption [display:inline-block] [vertical-align:middle] ml-[5px] py-[3px] px-[7px] rounded-[5px] [color:var(--color-warning)] [background:var(--color-warning-soft)]"
                >{{ low.length }}</span
              >
            </h2>
            <p>Segera lengkapi stok toko Anda</p>
          </div>
          <button
            class="text-button bg-transparent text-brand text-caption flex items-center gap-[7px] whitespace-nowrap"
            @click="navigate('Persediaan')"
          >
            Lihat semua <Icon name="arrow" :size="16" />
          </button>
        </div>
        <PaginatedTable
          :items="low"
          :reset-key="[page, period, from, to, search, role]"
          label="Barang stok rendah"
          :initial-page-size="5"
          v-slot="{ rows, start }"
        >
          <div class="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Nama barang</th>
                  <th>Stok toko</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in rows" :key="p.id">
                  <td>
                    <div class="product-cell">
                      <span class="grid h-8 w-8 place-items-center text-brand"
                        ><Icon name="box" :size="18"
                      /></span>
                      <div>
                        <strong>{{ p.name }}</strong><small>{{ p.variant }}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong>{{ num(p.shop) }}</strong><span class="text-muted text-caption">
                      {{ p.unit }}</span
                    >
                  </td>
                  <td><span class="badge warning">Stok rendah</span></td>
                </tr>
                <tr v-if="!low.length">
                  <td colspan="3" class="text-center py-[45px] px-[20px] text-muted leading-[1.9]">
                    Semua stok tersedia.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </PaginatedTable>
      </section>
      <section class="panel activity-panel">
        <div class="panel-heading">
          <div>
            <h2>Aktivitas terbaru</h2>
            <p>Catatan aktivitas usaha Anda</p>
          </div>
        </div>
        <div
          v-if="!db.sales.length && !db.movements.length && !db.expenses.length"
          class="activity-empty flex items-center flex-col justify-center text-center min-h-[230px] gap-3"
        >
          <span class="activity-circle text-muted grid place-items-center w-11 h-11"
            ><Icon name="history" :size="25" /></span
          ><strong>Siap mencatat langkah pertama</strong>
          <p>Transaksi dan pergerakan barang<br />akan muncul di sini.</p>
        </div>
        <div
          v-for="s in [
            ...db.sales.map((x) => ({
              ...x,
              label: 'Penjualan tersimpan',
              detail: money(x.total),
            })),
            ...db.movements.map((x) => ({ ...x, label: x.name, detail: x.status })),
            ...db.expenses.map((x) => ({ ...x, label: x.note, detail: money(x.amount) })),
          ]
            .sort((a, b) => b.id - a.id)
            .slice(0, 4)"
          class="activity-row flex items-center gap-2.5 py-[13px] px-[20px]"
          :key="s.id"
        >
          <span class="activity-circle text-muted grid place-items-center w-11 h-11"
            ><Icon name="check" :size="18"
          /></span>
          <div>
            <strong>{{ s.label }}</strong><small>{{ s.detail }}</small>
          </div>
          <span>{{ s.date.slice(0, 10) }}</span>
        </div>
      </section>
    </div>
    <section class="panel dashboard-attention mt-6">
      <div class="panel-heading">
        <div>
          <h2>Perlu ditindaklanjuti</h2>
          <p>Prioritas operasional toko Anda</p>
        </div>
        <span class="badge warning">{{ pendingRestocks + pendingTransfers }} menunggu</span>
      </div>
      <div class="attention-grid">
        <article>
          <Icon name="restock" :size="28" /><strong>{{ pendingRestocks }} pengajuan restok</strong>
          <p>Periksa kebutuhan barang dari toko.</p>
          <button class="primary" @click="navigate('Pengajuan Restok')">
            Tinjau pengajuan <Icon name="arrow" :size="16" />
          </button>
        </article>
        <article>
          <Icon name="transfer" :size="28" /><strong>{{ pendingTransfers }} draft transfer</strong>
          <p>Lengkapi jumlah fisik sebelum pengiriman.</p>
          <button class="primary" @click="navigate('Transfer ke toko')">
            Lihat draft transfer <Icon name="arrow" :size="16" />
          </button>
        </article>
        <article>
          <Icon name="box" :size="28" /><strong>{{ low.length }} barang stok rendah</strong>
          <p>Pastikan barang selalu tersedia di toko.</p>
          <button class="secondary" @click="navigate('Persediaan')">
            Periksa persediaan <Icon name="arrow" :size="16" />
          </button>
        </article>
      </div>
    </section>
  </template>
  <section v-else class="panel">
    <div class="panel-heading">
      <div>
        <h2>Catatan Transaksi</h2>
        <p>
          Pemasukan adalah penjualan termasuk KasBon dikurangi pengeluaran, bukan jumlah kas yang
          diterima.
        </p>
      </div>
      <button class="secondary" @click="exportReport">
        <Icon name="receive" :size="17" />Ekspor CSV (Excel)
      </button>
    </div>
    <section
      v-for="daily in dailyReports"
      :key="daily.date"
      class="mx-5 mb-6 overflow-hidden rounded-xl border border-line max-[640px]:mx-3"
      :aria-label="'Transaksi ' + dailyLabel(daily.date)"
    >
      <div class="panel-heading flex-wrap gap-2">
        <div>
          <h3 class="font-semibold">{{ dailyLabel(daily.date) }}</h3>
          <p>{{ daily.rows.length }} baris catatan transaksi</p>
        </div>
      </div>
      <PaginatedTable
        :items="daily.rows"
        :reset-key="[page, period, from, to, search, role]"
        :label="'Transaksi ' + daily.date"
        :initial-page-size="10"
        v-slot="{ rows }"
      >
        <div class="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Waktu / Referensi</th>
                <th>Jenis/kategori</th>
                <th>Keterangan</th>
                <th>Lembar</th>
                <th>Qty</th>
                <th>Harga Satuan</th>
                <th>Pembayaran</th>
                <th class="text-right">Penjualan</th>
                <th class="text-right">Pengeluaran</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td>
                  {{ row.date }}<small v-if="row.reference">{{ row.reference }}</small>
                </td>
                <td>{{ row.category }}</td>
                <td>{{ row.note }}</td>
                <td>{{ row.sheetQty > 0 ? num(row.sheetQty) : '—' }}</td>
                <td>{{ row.qty !== undefined ? num(row.qty) : '—' }}</td>
                <td>{{ row.price !== undefined ? money(row.price) : '—' }}</td>
                <td>{{ row.payment || '—' }}</td>
                <td class="text-right">{{ row.income !== undefined ? money(row.income) : '—' }}</td>
                <td class="text-right">
                  {{ row.expense !== undefined ? money(row.expense) : '—' }}
                </td>
              </tr>
              <tr v-if="!daily.rows.length">
                <td colspan="9" class="text-center py-[45px] px-[20px] text-muted leading-[1.9]">
                  Tidak ada transaksi pada tanggal ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </PaginatedTable>
      <div
        class="grid grid-cols-3 gap-3 border-t border-line px-5 py-4 text-label max-[640px]:grid-cols-1"
      >
        <p>
          Penjualan <strong class="block">{{ money(daily.income) }}</strong>
        </p>
        <p>
          Pengeluaran <strong class="block">{{ money(daily.expense) }}</strong>
        </p>
        <p>
          Penjualan − pengeluaran
          <strong class="block">{{ money(daily.income - daily.expense) }}</strong>
        </p>
      </div>
    </section>
    <p v-if="!dailyReports.length" class="px-5 py-8 text-center text-muted">
      Pilih rentang tanggal yang valid.
    </p>
  </section>
</template>
