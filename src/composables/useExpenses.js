import { ref } from 'vue'

export function useExpenses({ confirm, db, notify, day, money }) {
  const expense = ref({ date: day(), category: 'Perlengkapan toko', amount: '', note: '' }),
    expenseId = ref(null)
  function editExpense(entry) {
    expense.value = { ...entry }
    expenseId.value = entry.id
  }

  function saveExpense() {
    const entry = {
      ...expense.value,
      amount: Number(expense.value.amount),
      id: expenseId.value || Date.now(),
    }
    if (expenseId.value)
      Object.assign(
        db.value.expenses.find((x) => x.id === expenseId.value),
        entry,
      )
    else db.value.expenses.unshift(entry)
    expenseId.value = null
    expense.value = { date: day(), category: 'Perlengkapan toko', amount: '', note: '' }
    notify('Pengeluaran disimpan.')
  }
  function deleteExpense(e) {
    if (confirm(`Hapus pengeluaran ${e.note} senilai ${money(e.amount)}?`))
      db.value.expenses = db.value.expenses.filter((x) => x.id !== e.id)
  }

  return { expense, expenseId, editExpense, saveExpense, deleteExpense }
}
