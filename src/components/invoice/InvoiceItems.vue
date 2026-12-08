<script setup>
import { money, num } from '../../utils/formatters'
defineProps({ items: { type: Array, required: true } })
</script>
<template>
  <table class="invoice-items">
    <colgroup>
      <col class="receipt-price" />
      <col class="receipt-sheets" />
      <col class="receipt-qty" />
      <col class="receipt-amount" />
    </colgroup>
    <thead>
      <tr>
        <th>Harga</th>
        <th>Lembar</th>
        <th>Qty</th>
        <th>Jumlah</th>
      </tr>
    </thead>
    <tbody v-for="x in items" :key="x.id">
      <tr class="invoice-item-name">
        <td colspan="4">
          {{ x.invoiceName || x.name }}<small v-if="x.priceType === 'wholesale'">Grosir</small>
        </td>
      </tr>
      <tr class="invoice-item-values">
        <td>{{ money(x.price) }}</td>
        <td>
          {{
            (x.sheetQty ?? (x.stockUnit === 'lembar' ? x.stockQty : null)) > 0
              ? num(x.sheetQty ?? x.stockQty)
              : '—'
          }}
        </td>
        <td>{{ num(x.qty) }}</td>
        <td>{{ money(x.total) }}</td>
      </tr>
    </tbody>
  </table>
</template>
