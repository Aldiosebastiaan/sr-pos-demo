<script setup>
import { ref, watch } from 'vue'
import Icon from '../components/ui/AppIcon.vue'
import StoreLogo from '../components/ui/StoreLogo.vue'
import { usePosContext } from '../composables/usePosContext'

const { signIn, loginError } = usePosContext()
const accountRole = ref('Owner')
const username = ref('')
const password = ref('')
const showPassword = ref(false)
watch(accountRole, () => {
  username.value = ''
  password.value = ''
  loginError.value = ''
  showPassword.value = false
})
function submit() {
  signIn({ accountRole: accountRole.value, username: username.value, password: password.value })
}
</script>

<template>
  <main class="login-screen min-h-dvh grid bg-page p-6 place-items-center max-[800px]:p-4">
    <section
      class="login-layout grid w-full max-w-[1040px] grid-cols-[1fr_1fr] overflow-hidden rounded-[28px] border border-solid border-line-soft bg-card shadow-card max-[800px]:grid-cols-1"
    >
      <aside
        class="login-brand relative flex flex-col justify-between overflow-hidden p-12 text-on-brand max-[800px]:px-5 max-[800px]:py-4"
      >
        <a href="#" class="relative z-10 flex items-center gap-3" aria-label="SUMBER REJEKI">
          <StoreLogo :size="48" />
          <span class="text-[18px] font-semibold leading-tight tracking-wide"
            >SUMBER<br />REJEKI</span
          >
        </a>
        <div class="relative z-10 my-14 max-[800px]:hidden">
          <span class="text-caption font-medium tracking-[2px]">POS &amp; PERSEDIAAN</span>
          <h1 class="mt-4 text-[34px] leading-[1.3] tracking-[-1px] max-[640px]:text-[27px]">
            Toko lebih teratur.<br />Usaha lebih terkendali.
          </h1>
          <p class="mt-5 max-w-[340px] text-body leading-[1.8] text-on-brand">
            Kelola penjualan, pantau persediaan, dan jalankan operasional toko dalam satu tempat.
          </p>
          <div class="mt-8 flex flex-col gap-4 text-label max-[800px]:hidden">
            <span class="flex items-center gap-3"
              ><Icon name="cart" />Penjualan dan nota yang praktis</span
            >
            <span class="flex items-center gap-3"
              ><Icon name="box" />Persediaan gudang dan toko</span
            >
            <span class="flex items-center gap-3"
              ><Icon name="report" />Laporan usaha yang mudah dipantau</span
            >
          </div>
        </div>
        <span class="relative z-10 text-caption max-[800px]:hidden"
          >BUSA &amp; SUPLIER MATERIAL JOK</span
        >
      </aside>
      <div class="flex flex-col justify-center px-12 py-10 max-[800px]:px-5 max-[800px]:py-6">
        <span class="text-caption font-semibold tracking-[1.6px] text-brand max-[800px]:hidden"
          >SELAMAT DATANG KEMBALI</span
        >
        <h2
          class="mt-3 text-[28px] font-semibold tracking-[-0.7px] max-[800px]:mt-0 max-[800px]:text-[23px]"
        >
          Masuk ke akun Anda
        </h2>
        <p class="mt-3 text-label leading-relaxed text-muted max-[800px]:mt-2">
          Pilih peran untuk mengakses ruang kerja Anda.
        </p>
        <div
          class="my-7 grid grid-cols-2 gap-3 max-[800px]:my-5 max-[800px]:gap-2"
          aria-label="Pilih peran login"
        >
          <button
            v-for="choice in ['Owner', 'Kasir']"
            :key="choice"
            type="button"
            :aria-pressed="accountRole === choice"
            @click="accountRole = choice"
            :class="[
              'login-role flex min-h-[90px] min-w-0 flex-col items-start gap-2 rounded-xl border border-solid p-4 text-left max-[800px]:min-h-[76px] max-[800px]:gap-1.5 max-[800px]:p-3',
              accountRole === choice
                ? 'border-brand bg-brand-soft text-brand'
                : 'border-line-soft bg-card text-muted',
            ]"
          >
            <span class="flex w-full items-center gap-2">
              <Icon :name="choice === 'Owner' ? 'report' : 'cart'" :size="21" />
              <strong class="flex-1 text-body font-semibold">{{ choice }}</strong>
              <Icon v-if="accountRole === choice" name="check" :size="16" />
            </span>
            <span class="text-caption leading-relaxed max-[800px]:text-micro">{{
              choice === 'Owner' ? 'Pantau dan kelola usaha' : 'Layani transaksi toko'
            }}</span>
          </button>
        </div>
        <form
          :key="accountRole"
          class="login-form flex flex-col gap-5 max-[800px]:gap-4"
          @submit.prevent="submit"
        >
          <label class="flex flex-col gap-2 text-label font-medium text-ink"
            >Nama pengguna<input
              v-model="username"
              name="username"
              autocomplete="username"
              required
              :placeholder="accountRole === 'Owner' ? 'Nama pengguna owner' : 'Nama pengguna kasir'"
              :aria-invalid="!!loginError"
              :aria-describedby="loginError ? 'login-error' : undefined"
              class="w-full min-h-11 max-[800px]:text-base"
          /></label>
          <label class="flex flex-col gap-2 text-label font-medium text-ink"
            >Kata sandi<span
              class="login-password flex items-center rounded-lg border border-solid border-line bg-card"
              ><input
                v-model="password"
                name="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                required
                placeholder="Masukkan kata sandi"
                :aria-invalid="!!loginError"
                :aria-describedby="loginError ? 'login-error' : undefined"
                class="min-w-0 flex-1 border-0 bg-transparent max-[800px]:text-base" /><button
                type="button"
                class="icon-button mr-1 min-h-11 min-w-11"
                @click="showPassword = !showPassword"
                :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
              >
                <Icon :name="showPassword ? 'eye-off' : 'eye'" :size="19" /></button></span
          ></label>
          <p v-if="loginError" id="login-error" role="alert" class="text-label text-critical">
            {{ loginError }}
          </p>
          <button class="primary mt-1 min-h-12 w-full">
            Masuk sebagai {{ accountRole }}<Icon name="arrow" :size="18" />
          </button>
        </form>
        <details
          class="mt-6 max-[800px]:mt-4 rounded-lg border border-solid border-line-soft bg-page px-4 py-3 text-caption text-muted"
        >
          <summary class="cursor-pointer font-medium">Akun uji lokal</summary>
          <p class="mt-2 text-caption">
            {{ accountRole === 'Owner' ? 'Owner: owner / owner123' : 'Kasir: kasir / kasir123' }}
          </p>
          <p class="mt-2 text-caption leading-relaxed">
            Untuk mencoba tampilan. Login belum terhubung ke autentikasi server.
          </p>
        </details>
        <p class="mt-8 text-center text-caption text-muted max-[800px]:mt-4">
          © {{ new Date().getFullYear() }} SUMBER REJEKI
        </p>
      </div>
    </section>
  </main>
</template>

<style scoped>
.login-brand {
  background: var(--color-hero);
}
.login-brand::after {
  content: '';
  position: absolute;
  width: 420px;
  height: 420px;
  border: 1px solid var(--color-inverse-soft);
  border-radius: 50%;
  right: -240px;
  bottom: -100px;
  box-shadow:
    0 0 0 55px color-mix(in srgb, white 4%, transparent),
    0 0 0 110px color-mix(in srgb, white 3%, transparent);
  pointer-events: none;
}
.login-role {
  transition:
    border-color 0.15s,
    background-color 0.15s;
}
.login-role:hover {
  border-color: var(--color-primary);
}
.login-password:focus-within {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}
.login-password input:focus-visible {
  outline: none;
}
</style>
