<script setup>
import { money, num } from '../../utils/formatters'
defineProps({ items: { type: Array, required: true } })
</script>
<template>
  <table class="invoice-items">
    <colgroup>
      <col class="receipt-product" />
      <col class="receipt-sheets" />
      <col class="receipt-qty" />
      <col class="receipt-amount" />
    </colgroup>
    <thead>
      <tr>
        <th>Nama Barang<span class="invoice-price-label">Harga</span></th>
        <th>Lbr</th>
        <th>Qty</th>
        <th>Jumlah</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="x in items" :key="x.id" class="invoice-item-values">
        <td>
          <span class="invoice-item-title">{{ x.invoiceName || x.name }}</span>
          <small v-if="x.priceType === 'wholesale'" class="invoice-item-price">Grosir</small>
          <small class="invoice-item-price">{{ money(x.price) }}</small>
        </td>
        <td>
          {{
            (x.sheetQty ?? (x.stockUnit === 'lembar' ? x.stockQty : null)) > 0
              ? num(x.sheetQty ?? x.stockQty)
              : '—'
          }}
        </td>
        <td>
          {{ num(x.qty)
          }}<template v-if="x.priceBasis || x.stockUnit"
            >&nbsp;{{ x.priceBasis || x.stockUnit }}</template
          >
        </td>
        <td>{{ money(x.total) }}</td>
      </tr>
    </tbody>
  </table>
</template>
