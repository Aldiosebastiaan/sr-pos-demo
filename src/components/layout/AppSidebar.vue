<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import Icon from '../ui/AppIcon.vue'
import StoreLogo from '../ui/StoreLogo.vue'
import { usePosContext } from '../../composables/usePosContext'
const { db, role, page, mobile, menus, navigate, signOut } = usePosContext()
const collapsed = ref(false)
const smallScreen = ref(false)
const expanded = computed(() => (smallScreen.value ? mobile.value : !collapsed.value))
let media
function updateScreen() {
  smallScreen.value = media.matches
}
onMounted(() => {
  media = window.matchMedia('(max-width: 640px)')
  updateScreen()
  media.addEventListener('change', updateScreen)
})
onUnmounted(() => media?.removeEventListener('change', updateScreen))
function toggleSidebar() {
  if (smallScreen.value) mobile.value = !mobile.value
  else collapsed.value = !collapsed.value
}
function menuLabel(item) {
  return item[0] === 'Persediaan' && role.value === 'Kasir' ? 'Stok toko' : item[0]
}
</script>

<template>
  <aside :class="['sidebar', 'rail-sidebar', { open: mobile, 'is-collapsed': !expanded }]">
    <div class="sidebar-heading">
      <button
        class="sidebar-toggle"
        @click="toggleSidebar"
        :aria-expanded="expanded"
        aria-controls="sidebar-navigation"
        :aria-label="expanded ? 'Tutup sidebar' : 'Buka sidebar'"
        :title="expanded ? 'Tutup sidebar' : 'Buka sidebar'"
      >
        <Icon :name="expanded ? 'panel-collapse' : 'menu'" :size="20" />
      </button>
      <a
        class="sidebar-wordmark"
        href="#"
        @click.prevent="navigate(role === 'Owner' ? 'Dashboard' : 'Penjualan / POS')"
        aria-label="SUMBER REJEKI beranda"
        ><StoreLogo :size="40" /><span
          class="flex min-h-10 flex-col justify-center leading-[1.15] text-left"
          ><span>SUMBER</span><span>REJEKI</span></span
        ></a
      >
    </div>
    <nav id="sidebar-navigation" aria-label="Menu utama">
      <button
        v-for="item in menus"
        :key="item[0]"
        :class="{ active: page === item[0] }"
        @click="navigate(item[0])"
        :title="menuLabel(item)"
        :aria-label="menuLabel(item)"
        :aria-current="page === item[0] ? 'page' : undefined"
      >
        <span class="sidebar-menu-icon">
          <Icon :name="item[1]" :size="24" />
        </span>
        <span class="sidebar-menu-label"
          >{{ menuLabel(item)
          }}<span
            v-if="
              item[0] === 'Pengajuan Restok' &&
              db.movements.some((row) => row.status === 'Menunggu')
            "
            class="nav-count"
            >{{ db.movements.filter((row) => row.status === 'Menunggu').length }}</span
          ></span
        >
      </button>
    </nav>
    <div class="sidebar-bottom">
      <div class="profile">
        <button
          class="avatar sidebar-profile-button"
          :title="expanded ? 'Tutup sidebar' : 'Buka profil dan pilihan peran'"
          :aria-label="expanded ? 'Tutup sidebar' : 'Buka profil dan pilihan peran'"
          @click="toggleSidebar"
        >
          {{ role === 'Owner' ? 'O' : 'K' }}
        </button>
        <div class="sidebar-profile-details">
          <strong>{{ role === 'Owner' ? 'Admin toko' : 'Kasir toko' }}</strong><span
            class="block text-caption opacity-80"
            >{{ role }}</span
          >
        </div>
      </div>
      <button
        class="sidebar-signout flex w-full items-center bg-transparent text-on-brand"
        @click="signOut"
        title="Keluar"
        aria-label="Keluar dari akun"
      >
        <span class="grid w-[52px] shrink-0 place-items-center"
          ><Icon name="logout" :size="21" /></span
        ><span v-if="expanded" class="pl-[18px] text-label">Keluar</span>
      </button>
    </div>
  </aside>
</template>
