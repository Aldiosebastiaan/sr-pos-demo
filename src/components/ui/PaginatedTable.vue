<script setup>
import { usePagination } from '../../composables/usePagination.js'
const props = defineProps({
  items: { type: Array, required: true },
  resetKey: { default: null },
  initialPageSize: { type: Number, default: 10 },
  label: { type: String, default: 'Tabel' },
})
const { page, size, total, pageCount, start, rows, pages, goTo } = usePagination(
  () => props.items,
  { pageSize: props.initialPageSize, resetKey: () => props.resetKey },
)
</script>

<template>
  <div class="min-w-0">
    <slot :rows="rows" :start="start" />
    <nav
      :aria-label="'Pagination ' + label"
      class="table-pagination flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4 text-caption print:hidden"
    >
      <div class="pagination-summary flex min-w-0 flex-wrap items-center gap-3">
        <label class="pagination-size flex items-center gap-2"
          >Baris per halaman
          <select
            v-model.number="size"
            class="!w-auto !min-h-11 !shrink-0 !px-3 !py-1"
            :aria-label="'Baris per halaman ' + label"
          >
            <option
              v-for="value in [...new Set([5, 10, 25, 50, initialPageSize])].sort((a, b) => a - b)"
              :key="value"
              :value="value"
            >
              {{ value }}
            </option>
          </select>
        </label>
        <span aria-live="polite" class="pagination-range text-muted"
          >{{ total ? start + 1 : 0 }}–{{ Math.min(start + size, total) }} dari {{ total }}</span
        >
      </div>
      <div class="pagination-navigation flex min-w-0 flex-wrap items-center gap-1">
        <button
          type="button"
          class="pagination-button icon-button"
          :disabled="page === 1"
          :aria-label="'Halaman pertama ' + label"
          @click="goTo(1)"
        >
          «
        </button>
        <button
          type="button"
          class="pagination-button icon-button"
          :disabled="page === 1"
          :aria-label="'Halaman sebelumnya ' + label"
          @click="goTo(page - 1)"
        >
          ‹
        </button>
        <button
          v-for="value in pages"
          :key="value"
          type="button"
          :class="[
            'pagination-number pagination-button icon-button',
            value === page ? '!bg-brand !text-white' : '',
          ]"
          :aria-label="'Halaman ' + value + ' ' + label"
          :aria-current="value === page ? 'page' : undefined"
          @click="goTo(value)"
        >
          {{ value }}
        </button>
        <span
          class="pagination-position"
          aria-live="polite"
          :aria-label="'Halaman ' + page + ' dari ' + pageCount"
          >{{ page }} / {{ pageCount }}</span
        >
        <button
          type="button"
          class="pagination-button icon-button"
          :disabled="page === pageCount"
          :aria-label="'Halaman berikutnya ' + label"
          @click="goTo(page + 1)"
        >
          ›
        </button>
        <button
          type="button"
          class="pagination-button icon-button"
          :disabled="page === pageCount"
          :aria-label="'Halaman terakhir ' + label"
          @click="goTo(pageCount)"
        >
          »
        </button>
      </div>
    </nav>
  </div>
</template>

<style scoped>
.pagination-button {
  min-width: 36px;
  min-height: 40px;
  padding: 0 8px;
  flex-shrink: 0;
}
.pagination-position {
  display: none;
}
@media (max-width: 640px) {
  .table-pagination {
    flex-direction: column;
    align-items: stretch;
    padding: 16px 12px;
    gap: 12px;
  }
  .pagination-summary {
    justify-content: space-between;
    gap: 8px 12px;
  }
  .pagination-size {
    flex-direction: row;
    flex-wrap: wrap;
    min-width: 0;
  }
  .pagination-range {
    overflow-wrap: anywhere;
  }
  .pagination-navigation {
    display: grid;
    grid-template-columns: 40px 40px minmax(0, 1fr) 40px 40px;
    gap: 4px;
    width: 100%;
  }
  .pagination-button {
    width: 40px;
    min-width: 0;
    min-height: 44px;
    padding: 0;
  }
  .pagination-number {
    display: none;
  }
  .pagination-position {
    display: block;
    grid-column: 3;
    grid-row: 1;
    text-align: center;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
}
</style>
