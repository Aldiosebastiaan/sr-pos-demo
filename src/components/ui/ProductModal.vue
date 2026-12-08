<script setup>
import Icon from '../ui/AppIcon.vue'
import { usePosContext } from '../../composables/usePosContext'
const { role, modal, editId, productForm, saveProduct } = usePosContext()
</script>

<template>
  <div
    v-if="modal"
    class="modal-backdrop fixed [inset:0] [background:var(--color-overlay)] [backdrop-filter:blur(5px)] grid [place-items:center] z-[90] p-5"
    @click.self="modal = false"
  >
    <section
      class="dialog-surface bg-card rounded-[16px] w-[510px] max-w-full max-h-[90vh] overflow-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div class="panel-heading">
        <h2 id="modal-title">{{ editId ? 'Edit barang' : 'Tambah barang' }}</h2>
        <button class="icon-button" @click="modal = false" aria-label="Tutup">
          <Icon name="close" />
        </button>
      </div>
      <form class="form" @submit.prevent="saveProduct">
        <div class="form-row flex gap-4 max-[640px]:gap-2.5">
          <label>Kode barang<input v-model="productForm.code" required /></label
          ><label>Nama barang<input v-model="productForm.name" required /></label>
        </div>
        <label>Varian / ukuran<input v-model="productForm.variant" /></label>
        <label
          >Nama pada Nota (opsional)<input
            v-model="productForm.invoiceName"
            placeholder="Contoh: Busa KW"
            aria-describedby="invoice-name-help"
        /></label>
        <p id="invoice-name-help" class="text-caption text-muted">
          Nama ini menggantikan nama dan varian pada nota. Kosongkan untuk memakai nama dan varian
          asli.
        </p>
        <div class="form-row flex gap-4 max-[640px]:gap-2.5">
          <label
            >Satuan stok<select v-model="productForm.unit">
              <option>lembar</option>
              <option>kg</option>
              <option>meter</option>
              <option>kaleng</option>
              <option>pcs</option>
            </select></label
          ><label
            >Dasar harga<select v-model="productForm.basis">
              <option>kg</option>
              <option>lembar</option>
              <option>meter</option>
              <option>kaleng</option>
              <option>pcs</option>
            </select></label
          >
        </div>
        <div class="form-row flex gap-4 max-[640px]:flex-col">
          <label
            >Harga eceran (Rp)<input
              type="number"
              min="0"
              step="any"
              v-model.number="productForm.price"
              required
          /></label>
          <label
            >Harga grosir (Rp)<input
              type="number"
              min="0"
              step="any"
              v-model.number="productForm.wholesalePrice"
              placeholder="Belum diatur"
          /></label>
        </div>
        <p class="text-caption text-muted">
          Harga mengikuti dasar harga barang. Kosongkan harga grosir bila belum digunakan.
        </p>
        <button class="primary">Simpan barang</button>
      </form>
    </section>
  </div>
</template>
