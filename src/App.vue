<script setup>
import { provide } from 'vue'
import Icon from './components/ui/AppIcon.vue'
import SalesInvoice from './components/invoice/SalesInvoice.vue'
import InvoicePreview from './components/invoice/InvoicePreview.vue'
import { usePos } from './composables/usePos'
import { POS_CONTEXT } from './composables/usePosContext'
import LoginView from './views/LoginView.vue'
import DashboardView from './views/DashboardView.vue'
import InventoryView from './views/InventoryView.vue'
import PointOfSaleView from './views/PointOfSaleView.vue'
import KasbonView from './views/KasbonView.vue'
import ExpensesView from './views/ExpensesView.vue'
import SalesHistoryView from './views/SalesHistoryView.vue'
import StockCardView from './views/StockCardView.vue'
import StocktakeView from './views/StocktakeView.vue'
import StockMovementsView from './views/StockMovementsView.vue'
import AppSidebar from './components/layout/AppSidebar.vue'
import AppHeader from './components/layout/AppHeader.vue'
import AppFooter from './components/layout/AppFooter.vue'
import ProductModal from './components/ui/ProductModal.vue'

const context = usePos()
provide(POS_CONTEXT, context)
const { isAuthenticated, page, period, from, to, toast, openProduct, invoice } = context
</script>

<template>
  <LoginView v-if="!isAuthenticated" />
  <template v-else>
    <div class="app-shell">
      <AppSidebar />
      <main class="min-w-0 flex-1">
        <AppHeader />
        <div
          :key="page"
          class="page-content p-[31px_34px_0] pt-6.5 max-[1200.01px]:p-[28px_24px_0] max-[640.01px]:p-[23px_16px_0]"
        >
          <div
            class="page-heading flex items-center justify-between gap-5 mb-5.5 max-[900.01px]:items-start max-[640.01px]:gap-3 max-[640.01px]:flex-wrap max-[640.01px]:mb-5.5"
          >
            <div>
              <div
                class="font-poppins text-micro font-semibold tracking-[1.6px] text-muted mb-[7px] max-[640.01px]:text-micro"
              >
                {{ page === 'Dashboard' ? 'SELAMAT DATANG KEMBALI' : 'SUMBER REJEKI' }}
              </div>
              <h1>{{ page === 'Dashboard' ? 'Sekilas usaha Anda' : page }}</h1>
              <p>
                {{
                  page === 'Dashboard'
                    ? 'Pantau penjualan dan persediaan. Semua dalam satu tempat.'
                    : page === 'Penjualan / POS'
                      ? 'Transaksi lebih mudah, pelayanan lebih cepat.'
                      : page === 'Persediaan'
                        ? 'Kelola ketersediaan barang di setiap lokasi.'
                        : 'Kelola aktivitas toko dengan lebih teratur.'
                }}
              </p>
            </div>
            <div
              v-if="
                [
                  'Dashboard',
                  'Kartu Stok',
                  'Laporan',
                  'Pengeluaran',
                  'KasBon',
                  'Riwayat Penjualan',
                  'Penerimaan Barang',
                  'Transfer ke toko',
                  'Pengajuan Restok',
                ].includes(page)
              "
              class="period flex items-center gap-2 py-[0] px-[12px] bg-card [border:1px_solid_var(--color-border-soft)] rounded-[8px] shrink-0 h-[39px] [color:var(--color-text-secondary)] max-[640.01px]:h-9"
            >
              <Icon name="calendar" :size="17" /><select
                v-model="period"
                aria-label="Filter periode"
              >
                <option>Hari ini</option>
                <option>Kemarin</option>
                <option>7 hari terakhir</option>
                <option>Bulan ini</option>
                <option>Rentang tanggal</option>
              </select>
            </div>
            <button v-if="page === 'Master Barang'" class="primary" @click="openProduct()">
              <Icon name="plus" :size="18" />Tambah barang
            </button>
          </div>
          <div
            v-if="period === 'Rentang tanggal'"
            class="range flex items-end gap-[15px] mb-5.5 max-[640.01px]:flex-wrap"
          >
            <label>Dari <input type="date" v-model="from" /></label
            ><label>Sampai <input type="date" v-model="to" /></label
            ><span v-if="to < from" class="text-critical"
              >Tanggal akhir harus setelah tanggal awal.</span
            >
          </div>
          <DashboardView v-if="page === 'Dashboard' || page === 'Laporan'" />
          <InventoryView v-if="page === 'Persediaan' || page === 'Master Barang'" />
          <PointOfSaleView v-if="page === 'Penjualan / POS'" />
          <KasbonView v-if="page === 'KasBon'" />
          <ExpensesView v-if="page === 'Pengeluaran'" />
          <SalesHistoryView v-if="page === 'Riwayat Penjualan'" />
          <StockCardView v-if="page === 'Kartu Stok'" />
          <StocktakeView v-if="page === 'Stok opname'" />
          <StockMovementsView
            v-if="['Penerimaan Barang', 'Transfer ke toko', 'Pengajuan Restok'].includes(page)"
          />
          <InvoicePreview v-if="invoice && page === 'Penjualan / POS'" />
          <AppFooter />
        </div>
      </main>
    </div>
    <div
      v-if="toast"
      class="toast fixed [bottom:28px] [left:50%] [transform:translateX(-50%)] [background:var(--color-text-secondary)] text-on-brand flex items-center gap-3 [box-shadow:var(--shadow-floating)] [border:1px_solid_var(--color-border)] rounded-[12px] py-[12px] px-[15px] z-[100] max-w-[90%] text-body max-[640.01px]:[bottom:15px] max-[640.01px]:text-label max-[640.01px]:min-w-[290px]"
      role="status"
    >
      <Icon name="check" :size="19" />{{ toast
      }}<button class="icon-button" @click="toast = ''" aria-label="Tutup pesan">
        <Icon name="close" :size="16" />
      </button>
    </div>
    <ProductModal />
    <SalesInvoice v-if="invoice" :invoice="invoice" class="print-only" />
  </template>
</template>
