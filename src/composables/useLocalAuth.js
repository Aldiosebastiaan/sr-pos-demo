import { ref } from 'vue'

// UI-only accounts for the local prototype. Replace with server authentication before deployment.
const localAccounts = {
  Owner: { username: 'owner', password: 'owner123' },
  Kasir: { username: 'kasir', password: 'kasir123' },
}

export function useLocalAuth({ onSignIn, onSignOut }) {
  const isAuthenticated = ref(false)
  const loginError = ref('')

  function signIn({ accountRole, username, password }) {
    const account = localAccounts[accountRole]
    if (!account || account.username !== username.trim() || account.password !== password) {
      loginError.value = 'Nama pengguna atau kata sandi tidak sesuai dengan peran yang dipilih.'
      return false
    }
    loginError.value = ''
    onSignIn(accountRole)
    isAuthenticated.value = true
    return true
  }

  function signOut() {
    isAuthenticated.value = false
    loginError.value = ''
    onSignOut()
  }

  return { isAuthenticated, loginError, signIn, signOut }
}
