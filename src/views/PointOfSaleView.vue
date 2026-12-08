<script setup>
import Icon from '../components/ui/AppIcon.vue'
import { usePosContext } from '../composables/usePosContext'
const {
  confirm,
  search,
  products,
  cart,
  selected,
  qty,
  weight,
  priceType,
  paymentMethod,
  posCustomerKey,
  newCustomerName,
  newCustomerContact,
  posCustomers,
  paymentMethods,
  selectedPrice,
  priceTypes,
  invoice,
  chosen,
  total,
  addCart,
  prepareInvoice,
  completeSale,
  money,
  num,
} = usePosContext()
</script>

<template>
  <div class="grid grid-cols-[1fr_1.3fr] items-start gap-[22px] max-[1200px]:grid-cols-1">
    <section class="panel">
      <div class="panel-heading">
        <h2>Pilih barang</h2>
      </div>
      <form class="form" @submit.prevent="addCart">
        <label
          class="search-label flex items-center gap-2.5 text-label whitespace-nowrap max-[640.01px]:flex-wrap"
          >Cari Barang:
          <span class="search">
            <Icon name="search" :size="18" /><input
              v-model="search"
              placeholder="Cari kode atau nama barang"
            /> </span></label
        ><label
          >Barang<select v-model="selected" required>
            <option value="">Pilih barang</option>
            <option v-for="p in products" :value="p.id">
              {{ p.code }} · {{ p.name }} {{ p.variant }}
            </option>
          </select></label
        >
        <p v-if="!products.length" class="text-muted text-caption">Barang tidak ditemukan.</p>
        <div
          v-if="chosen"
          class="selected-product flex items-center gap-[9px] [background:var(--color-surface-soft)] rounded-[8px] p-3 text-caption text-muted flex-wrap"
        >
          <Icon name="box" /><span
            >Stok tersedia: <strong>{{ num(chosen.shop) }} {{ chosen.unit }}</strong></span
          ><strong>{{
            selectedPrice == null
              ? 'Harga belum diatur'
              : money(selectedPrice) + ' / ' + chosen.basis
          }}</strong>
        </div>
        <label
          >Jenis harga<select v-model="priceType" :disabled="!chosen" aria-label="Jenis harga">
            <option value="retail">Eceran{{ chosen ? ' · ' + money(chosen.price) : '' }}</option>
            <option value="wholesale" :disabled="chosen?.wholesalePrice == null">
              Grosir{{
                chosen?.wholesalePrice == null
                  ? ' · Belum diatur'
                  : ' · ' + money(chosen.wholesalePrice)
              }}
            </option>
          </select></label
        >
        <div class="form-row flex gap-4 max-[640px]:gap-2.5">
          <label v-if="chosen?.unit !== 'kg'"
            >Jumlah {{ chosen?.unit || 'barang'
            }}<input
              type="number"
              v-model="qty"
              :min="['lembar', 'pcs', 'kaleng'].includes(chosen?.unit) ? 1 : 0.01"
              :step="['lembar', 'pcs', 'kaleng'].includes(chosen?.unit) ? 1 : 'any'"
              required /></label
          ><label v-if="chosen?.basis === 'kg'"
            >Berat hasil timbang (kg)<input
              type="number"
              min="0.001"
              step="any"
              v-model="weight"
              required
              placeholder="0.0"
          /></label>
        </div>
        <button class="primary" :disabled="!chosen || selectedPrice == null">Tambah +</button>
      </form>
    </section>
    <section class="panel">
      <div class="panel-heading">
        <h2>
          Keranjang
          <span
            class="count-badge text-caption [display:inline-block] [vertical-align:middle] ml-[5px] py-[3px] px-[7px] rounded-[5px] [color:var(--color-warning)] [background:var(--color-warning-soft)]"
            >{{ cart.length }}</span
          >
        </h2>
        <Icon name="cart" />
      </div>
      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Barang</th>
              <th>Harga</th>
              <th>Lembar</th>
              <th>Qty</th>
              <th>Jumlah</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(x, i) in cart" :key="x.id">
              <td>{{ x.name }}<small v-if="x.priceType === 'wholesale'">Grosir</small></td>
              <td>{{ money(x.price) }}</td>
              <td>
                {{
                  (x.sheetQty ?? (x.stockUnit === 'lembar' ? x.stockQty : null)) > 0
                    ? num(x.sheetQty ?? x.stockQty) + ' lembar'
                    : '—'
                }}
              </td>
              <td>{{ num(x.qty) }}</td>
              <td>{{ money(x.total) }}</td>
              <td>
                <button
                  class="icon-button danger"
                  aria-label="Hapus dari keranjang"
                  @click="confirm('Hapus ' + x.name + ' dari keranjang?') && cart.splice(i, 1)"
                >
                  <Icon name="trash" :size="16" />
                </button>
              </td>
            </tr>
            <tr v-if="!cart.length">
              <td colspan="6" class="text-center py-[45px] px-[20px] text-muted leading-[1.9]">
                Keranjang masih kosong.<br />Pilih barang untuk memulai transaksi.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="cart-total flex justify-between p-5.5 text-base">
        Subtotal: <strong>{{ money(total) }}</strong>
      </div>
      <label v-if="cart.length" class="mx-[23px] mb-5 flex flex-col gap-2 text-label font-medium"
        >Metode pembayaran<select
          v-model="paymentMethod"
          aria-label="Metode pembayaran"
          :disabled="!cart.length"
        >
          <option v-for="(label, value) in paymentMethods" :key="value" :value="value">
            {{ label }}
          </option>
        </select></label
      >
      <div
        v-if="cart.length && paymentMethod === 'kasbon'"
        class="mx-[23px] mb-5 flex flex-col gap-4 rounded-xl border border-solid border-line-soft bg-brand-soft p-4"
      >
        <label class="flex flex-col gap-2 text-label font-medium"
          >Pelanggan KasBon<select v-model="posCustomerKey" aria-label="Pelanggan KasBon">
            <option value="">Pilih pelanggan</option>
            <option v-for="customer in posCustomers" :key="customer.key" :value="customer.key">
              {{ customer.name }}
            </option>
            <option value="__new__">+ Pelanggan baru</option>
          </select></label
        >
        <template v-if="posCustomerKey === '__new__'"
          ><label class="flex flex-col gap-2 text-label font-medium"
            >Nama pelanggan<input
              v-model="newCustomerName"
              placeholder="Nama pelanggan KasBon" /></label
          ><label class="flex flex-col gap-2 text-label font-medium"
            >Kontak pelanggan (opsional)<input
              type="tel"
              v-model="newCustomerContact"
              placeholder="Nomor HP / WA" /></label
        ></template>
        <p class="text-caption text-muted">
          Utang {{ money(total) }} akan dicatat otomatis setelah penjualan diselesaikan.
        </p>
      </div>
      <div class="mt-[18px] flex flex-wrap justify-end gap-3 px-[23px] pb-[23px]">
        <button class="secondary" :disabled="!cart.length && !invoice" @click="prepareInvoice">
          <Icon name="print" :size="18" />Pratinjau Nota
        </button>
        <button class="primary" :disabled="!cart.length" @click="completeSale">
          <Icon name="check" :size="18" />Selesaikan Penjualan
        </button>
      </div>
    </section>
  </div>
</template>
