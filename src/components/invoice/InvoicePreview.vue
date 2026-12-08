<script setup>
import Icon from '../ui/AppIcon.vue'
import SalesInvoice from './SalesInvoice.vue'
import { usePosContext } from '../../composables/usePosContext'

const { invoice, invoiceSaved, cart, completeSale, printInvoice, reprint } = usePosContext()
</script>

<template>
  <section
    id="invoice-preview"
    class="invoice-preview mt-[25px] [border:1px_solid_var(--color-border-soft)] rounded-[12px] overflow-hidden [background:white]"
    aria-labelledby="invoice-preview-title"
  >
    <div class="panel-heading">
      <h2 id="invoice-preview-title">Pratinjau Nota</h2>
      <span :class="['badge', invoiceSaved ? 'success' : 'warning']">
        {{ invoiceSaved ? 'Tersimpan' : 'Draft' }} · {{ invoice.id }}
      </span>
    </div>
    <SalesInvoice :invoice="invoice" />
    <div class="mt-[18px] flex flex-wrap justify-end gap-3 px-[23px] pb-[23px]">
      <button v-if="!invoiceSaved" class="primary" :disabled="!cart.length" @click="completeSale">
        <Icon name="check" :size="18" />Selesaikan Penjualan
      </button>
      <button class="secondary" :disabled="!invoiceSaved" @click="printInvoice">
        <Icon name="print" :size="18" />Cetak Nota
      </button>
      <button class="secondary" :disabled="!invoiceSaved" @click="reprint(invoice)">
        <Icon name="print" :size="18" />Cetak Ulang Nota
      </button>
    </div>
  </section>
</template>
