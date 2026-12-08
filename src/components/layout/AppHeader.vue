<script setup>
import { ref } from 'vue'
import Icon from '../ui/AppIcon.vue'
import { usePosContext } from '../../composables/usePosContext'
const { role, page, dateLabel, navigate, search } = usePosContext()
const query = ref('')
function searchCatalog() {
  if (!query.value.trim()) return
  navigate('Master Barang')
  search.value = query.value.trim()
}
</script>

<template>
  <header class="topbar">
    <div class="header-page flex gap-2.5 items-center">
      <div>
        <strong>{{ page }}</strong><small>Kelola operasional SUMBER REJEKI</small>
      </div>
    </div>
    <div class="topbar-right flex items-center gap-[19px] max-[640.01px]:gap-2">
      <form class="header-search" role="search" @submit.prevent="searchCatalog">
        <button type="submit" aria-label="Cari di master barang">
          <Icon name="search" :size="17" />
        </button>
        <input v-model="query" aria-label="Cari barang di katalog" placeholder="Cari barang..." />
      </form>
      <span class="date"><Icon name="calendar" :size="16" />{{ dateLabel }}</span>
      <span
        class="header-avatar grid [place-items:center] w-8 h-8 shrink-0 text-on-brand bg-brand rounded-[50%] text-label [font-weight:600]"
        :title="role"
        >{{ role === 'Owner' ? 'O' : 'K' }}</span
      >
    </div>
  </header>
</template>
