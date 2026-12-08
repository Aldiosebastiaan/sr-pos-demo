import { useStockCard } from './useStockCard'
import { useKasbon } from './useKasbon'
import { useLocalAuth } from './useLocalAuth'
import { useCatalog } from './useCatalog'
import { useSales } from './useSales'
import { useExpenses } from './useExpenses'
import { useStockMovements } from './useStockMovements'
import { useStocktake } from './useStocktake'
import { useReports } from './useReports'
import { computed, ref, watch } from 'vue'
import { day, money, num } from '../utils/formatters'
import { loadState, saveState } from '../services/storage'

// A single state instance is provided by App.vue to all feature views.
export function usePos() {
  const confirm = (message) => window.confirm(message)
  const db = ref(loadState())
  watch(db, saveState, { deep: true, immediate: true })
  const role = ref('Owner'),
    page = ref('Dashboard'),
    search = ref(''),
    period = ref('Hari ini'),
    from = ref(day()),
    to = ref(day()),
    mobile = ref(false),
    toast = ref(''),
    modal = ref(false),
    editId = ref(null)
  let toastTimer
  function notify(s) {
    toast.value = s
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => (toast.value = ''), 4500)
  }
  const nav = [
    ['Dashboard', 'dashboard', 'Owner'],
    ['Persediaan', 'box', 'all'],
    ['Kartu Stok', 'history', 'all'],
    ['Penjualan / POS', 'cart', 'Kasir'],
    ['Penerimaan Barang', 'receive', 'all'],
    ['Transfer ke toko', 'transfer', 'Owner'],
    ['Pengajuan Restok', 'restock', 'all'],
    ['Stok opname', 'check', 'all'],
    ['Pengeluaran', 'wallet', 'all'],
    ['KasBon', 'wallet', 'all'],
    ['Riwayat Penjualan', 'history', 'Kasir'],
    ['Laporan', 'report', 'all'],
    ['Master Barang', 'box', 'all'],
  ]
  const menus = computed(() => nav.filter((n) => n[2] === 'all' || n[2] === role.value))
  function navigate(p) {
    page.value = p
    search.value = ''
    period.value = 'Hari ini'
    mobile.value = false
  }
  watch(role, () => navigate(role.value === 'Owner' ? 'Dashboard' : 'Penjualan / POS'))
  function inPeriod(d) {
    const date = d.includes('T')
        ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date(d))
        : d.slice(0, 10),
      today = day()
    if (period.value === 'Rentang tanggal')
      return from.value <= to.value && date >= from.value && date <= to.value
    const start = new Date(today + 'T12:00:00+07:00')
    if (period.value === 'Kemarin') start.setDate(start.getDate() - 1)
    if (period.value === '7 hari terakhir') start.setDate(start.getDate() - 6)
    const begin =
      period.value === 'Bulan ini'
        ? today.slice(0, 7) + '-01'
        : new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(start)
    return date >= begin && date <= (period.value === 'Kemarin' ? begin : today)
  }
  const products = computed(() =>
    db.value.products.filter(
      (p) =>
        !p.inactive &&
        `${p.code} ${p.name} ${p.variant}`.toLowerCase().includes(search.value.toLowerCase()),
    ),
  )
  const sales = computed(() => db.value.sales.filter((s) => inPeriod(s.date)))
  const expenses = computed(() => db.value.expenses.filter((s) => inPeriod(s.date)))
  const revenue = computed(() => sales.value.reduce((s, x) => s + x.total, 0)),
    spending = computed(() => expenses.value.reduce((s, x) => s + x.amount, 0))
  const low = computed(() => db.value.products.filter((p) => !p.inactive && p.shop < p.min))
  const dateLabel = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date())
  const { productForm, openProduct, saveProduct, removeProduct } = useCatalog({
    confirm,
    db,
    modal,
    editId,
    notify,
  })
  const {
    cart,
    selected,
    qty,
    weight,
    priceType,
    paymentMethod,
    posCustomerKey,
    newCustomerName,
    newCustomerContact,
    posCustomers,
    clearPosCustomer,
    paymentMethods,
    paymentMethodLabel,
    selectedPrice,
    priceTypes,
    invoice,
    invoiceSaved,
    chosen,
    total,
    addCart,
    prepareInvoice,
    completeSale,
    printInvoice,
    reprint,
  } = useSales({ db, notify, day })
  const { expense, expenseId, editExpense, saveExpense, deleteExpense } = useExpenses({
    confirm,
    db,
    notify,
    day,
    money,
  })
  const {
    movement,
    editingMovementId,
    editMovement,
    cancelMovementEdit,
    movementType,
    movements,
    addMovement,
    actionable,
    processMovements,
  } = useStockMovements({ confirm, db, role, page, notify, inPeriod, day })
  const { opname, saveOpname } = useStocktake({ db, role, notify, day })
  const { exportReport } = useReports({ notify, sales, expenses })
  const kasbon = useKasbon({ db, role, page, search, inPeriod, notify, confirm, day, money })
  const stockCard = useStockCard({ db, role, period, from, to, day, navigate })
  const { isAuthenticated, loginError, signIn, signOut } = useLocalAuth({
    onSignIn(accountRole) {
      role.value = accountRole
      navigate(accountRole === 'Owner' ? 'Dashboard' : 'Penjualan / POS')
    },
    onSignOut() {
      cart.value = []
      invoice.value = null
      selected.value = ''
      qty.value = 1
      weight.value = ''
      priceType.value = 'retail'
      paymentMethod.value = 'cash'
      clearPosCustomer()
      expenseId.value = null
      expense.value = { date: day(), category: 'Perlengkapan toko', amount: '', note: '' }
      opname.value = { productId: '', location: 'shop', physical: '', note: '' }
      modal.value = false
      toast.value = ''
      cancelMovementEdit()
      kasbon.cancelKasbonEdit()
      navigate('Dashboard')
    },
  })

  return {
    ...stockCard,
    ...kasbon,
    isAuthenticated,
    loginError,
    signIn,
    signOut,
    confirm,
    db,
    role,
    page,
    search,
    period,
    from,
    to,
    mobile,
    toast,
    modal,
    editId,
    notify,
    nav,
    menus,
    navigate,
    inPeriod,
    products,
    sales,
    expenses,
    revenue,
    spending,
    low,
    dateLabel,
    productForm,
    openProduct,
    saveProduct,
    removeProduct,
    cart,
    selected,
    qty,
    weight,
    priceType,
    paymentMethod,
    posCustomerKey,
    newCustomerName,
    newCustomerContact,
    posCustomers,
    clearPosCustomer,
    paymentMethods,
    paymentMethodLabel,
    selectedPrice,
    priceTypes,
    invoice,
    invoiceSaved,
    chosen,
    total,
    addCart,
    prepareInvoice,
    completeSale,
    printInvoice,
    reprint,
    expense,
    expenseId,
    editExpense,
    saveExpense,
    deleteExpense,
    movement,
    editingMovementId,
    editMovement,
    cancelMovementEdit,
    movementType,
    movements,
    addMovement,
    actionable,
    processMovements,
    opname,
    saveOpname,
    exportReport,
    day,
    money,
    num,
  }
}
