<script setup>
import { paymentMethodLabel } from '../../utils/paymentMethods.js'
import StoreLogo from '../ui/StoreLogo.vue'
import InvoiceItems from './InvoiceItems.vue'
import { money } from '../../utils/formatters'
defineProps({
  invoice: { type: Object, required: true },
})
</script>

<template>
  <div class="invoice-paper">
    <div class="invoice-brand">
      <StoreLogo :size="32" />
      <div>
        <h2>SUMBER REJEKI</h2>
        <strong>BUSA &amp; SUPLIER MATERIAL JOK</strong>
        <p>HP/WA 085 225 687 060</p>
      </div>
    </div>
    <div class="invoice-meta">
      <span>Nota: {{ invoice.id }}</span
      ><span>{{
        new Date(invoice.date).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })
      }}</span>
    </div>
    <p class="invoice-payment">Pembayaran: {{ paymentMethodLabel(invoice.paymentMethod) }}</p>
    <p v-if="invoice.paymentMethod === 'kasbon' && invoice.customer" class="invoice-payment">
      Pelanggan: {{ invoice.customer.name }}
    </p>
    <InvoiceItems :items="invoice.items" />
    <div class="invoice-total">Total harga: {{ money(invoice.total) }}</div>
    <p class="invoice-footer">Perhatian: Cek barang sebelum membayar</p>
  </div>
</template>
