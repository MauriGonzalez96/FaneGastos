import { defineStore, acceptHMRUpdate } from 'pinia'
import { storage } from '@/utils/storage'
import {
  compareLocalDates,
  currentMonthKey,
  isExpenseVisible,
  monthKeyFromDate,
  shiftMonthKey,
  todayLocalISO
} from '@/utils/money'

function emptyState () {
  return {
    salaries: {},
    categories: [],
    expenses: []
  }
}

/** Borra del storage los gastos con más de 6 meses (no solo los oculta). */
function keepVisibleExpenses (expenses) {
  return (Array.isArray(expenses) ? expenses : []).filter((e) => isExpenseVisible(e.date))
}

/** Meses de salario más viejos que la ventana de 6 meses. */
function salaryCutoffKey (now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), 1)
  d.setMonth(d.getMonth() - 6)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function keepVisibleSalaries (salaries) {
  const cutoff = salaryCutoffKey()
  const out = {}
  const source = salaries && typeof salaries === 'object' ? salaries : {}
  for (const [key, value] of Object.entries(source)) {
    if (/^\d{4}-\d{2}$/.test(key) && key >= cutoff) {
      out[key] = Number(value) || 0
    }
  }
  return out
}

function migrateSalaries (saved) {
  let salaries = keepVisibleSalaries(saved.salaries)
  // Migración: sueldo global viejo → mes actual
  if (
    Object.keys(salaries).length === 0 &&
    saved.salary != null &&
    Number(saved.salary) > 0
  ) {
    salaries = { [currentMonthKey()]: Number(saved.salary) }
  }
  return salaries
}

function validateExpensePayload ({ amount, categoryId }, categoryExists) {
  const value = Number(amount)
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error('El monto debe ser mayor a 0')
  }
  if (!categoryExists(categoryId)) {
    throw new Error('Seleccioná una categoría válida')
  }
  return value
}

function readInitialState () {
  try {
    const raw = localStorage.getItem('fanegastos-data')
    if (!raw) return emptyState()

    const saved = JSON.parse(raw)
    const allExpenses = Array.isArray(saved.expenses) ? saved.expenses : []
    const expenses = keepVisibleExpenses(allExpenses)
    const salaries = migrateSalaries(saved)
    const state = {
      salaries,
      categories: Array.isArray(saved.categories) ? saved.categories : [],
      expenses
    }

    const cleaned =
      expenses.length !== allExpenses.length ||
      JSON.stringify(salaries) !== JSON.stringify(saved.salaries || {}) ||
      saved.salary != null

    if (cleaned) {
      localStorage.setItem('fanegastos-data', JSON.stringify(state))
    }

    return state
  } catch {
    return emptyState()
  }
}

export const useGastosStore = defineStore('gastos', {
  state: () => ({
    ...readInitialState(),
    ready: true,
    error: null
  }),

  getters: {
    categoryById: (state) => (id) =>
      state.categories.find((c) => c.id === id) ?? null,

    /** Gastos visibles: no pasaron 6 meses desde su fecha (incluye futuros). */
    expensesLast6Months (state) {
      return state.expenses
        .filter((e) => isExpenseVisible(e.date))
        .sort((a, b) => compareLocalDates(b.date, a.date))
    },

    /** Solo meses con gastos visibles y/o salario cargado. */
    monthsInRange () {
      const spentMap = new Map()
      for (const expense of this.expensesLast6Months) {
        const key = monthKeyFromDate(expense.date)
        if (!key) continue
        spentMap.set(key, (spentMap.get(key) || 0) + Number(expense.amount || 0))
      }

      const keys = new Set([
        ...spentMap.keys(),
        ...Object.keys(this.salaries || {})
      ])

      return [...keys]
        .sort((a, b) => b.localeCompare(a))
        .map((month) => {
          const spent = spentMap.get(month) || 0
          const salary = Number(this.salaries?.[month] || 0)
          return {
            month,
            total: spent,
            salary,
            remaining: salary - spent,
            hasSalary: salary > 0
          }
        })
    },

    salaryForMonth () {
      return (monthKey) => Number(this.salaries?.[monthKey] || 0)
    },

    /** Snapshot de análisis por mes (sueldo, gastado, diferencia). */
    monthlyBalances () {
      return this.monthsInRange.map((row) => ({
        month: row.month,
        label: row.month,
        salary: row.salary,
        spent: row.total,
        remaining: row.remaining
      }))
    },
    expensesForMonth () {
      return (monthKey) => {
        const list = monthKey
          ? this.expensesLast6Months.filter((e) => monthKeyFromDate(e.date) === monthKey)
          : this.expensesLast6Months
        return [...list].sort((a, b) => compareLocalDates(b.date, a.date))
      }
    },

    filteredExpenses () {
      return ({
        monthKey = null,
        categoryId = null,
        fromDate = null,
        toDate = null,
        search = '',
        sortBy = 'date-desc'
      } = {}) => {
        let list = monthKey
          ? this.expensesLast6Months.filter((e) => monthKeyFromDate(e.date) === monthKey)
          : [...this.expensesLast6Months]

        if (categoryId) {
          list = list.filter((e) => e.categoryId === categoryId)
        }
        if (fromDate) {
          list = list.filter((e) => e.date >= fromDate)
        }
        if (toDate) {
          list = list.filter((e) => e.date <= toDate)
        }
        if (search.trim()) {
          const q = search.trim().toLowerCase()
          list = list.filter((e) => {
            const cat = this.categoryById(e.categoryId)?.name || ''
            return (
              cat.toLowerCase().includes(q) ||
              String(e.note || '').toLowerCase().includes(q) ||
              String(e.amount).includes(q) ||
              e.date.includes(q)
            )
          })
        }

        const sorters = {
          'date-desc': (a, b) => compareLocalDates(b.date, a.date),
          'date-asc': (a, b) => compareLocalDates(a.date, b.date),
          'amount-desc': (a, b) => Number(b.amount) - Number(a.amount),
          'amount-asc': (a, b) => Number(a.amount) - Number(b.amount)
        }
        return [...list].sort(sorters[sortBy] || sorters['date-desc'])
      }
    },

    totalsByCategoryFor () {
      return (expenses) => {
        const map = new Map()
        for (const expense of expenses) {
          map.set(
            expense.categoryId,
            (map.get(expense.categoryId) || 0) + Number(expense.amount || 0)
          )
        }
        return [...map.entries()]
          .map(([categoryId, total]) => ({
            categoryId,
            name: this.categoryById(categoryId)?.name || 'Sin categoría',
            color: this.categoryById(categoryId)?.color || '#9E9E9E',
            total
          }))
          .sort((a, b) => b.total - a.total)
      }
    },

    monthTotal () {
      return (monthKey) =>
        this.expensesForMonth(monthKey).reduce((s, e) => s + Number(e.amount || 0), 0)
    },

    monthComparison () {
      return (monthKey) => {
        const key = monthKey || currentMonthKey()
        const current = this.monthTotal(key)
        const previousKey = shiftMonthKey(key, -1)
        const previous = this.monthTotal(previousKey)
        const diff = current - previous
        const pct = previous > 0 ? (diff / previous) * 100 : (current > 0 ? 100 : 0)
        return {
          currentKey: key,
          previousKey,
          current,
          previous,
          diff,
          pct,
          trend: diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat'
        }
      }
    },

    balanceForMonth () {
      return (monthKey) => {
        const key = monthKey || currentMonthKey()
        const spent = this.monthTotal(key)
        const salary = this.salaryForMonth(key)
        return {
          month: key,
          salary,
          spent,
          remaining: salary - spent
        }
      }
    }
  },

  actions: {
    async persist () {
      this.error = null
      try {
        this.expenses = keepVisibleExpenses(this.expenses)
        this.salaries = keepVisibleSalaries(this.salaries)
        // Guardamos también el análisis del mes (diferencia) para consulta rápida
        const balances = {}
        for (const row of this.monthsInRange) {
          balances[row.month] = {
            salary: row.salary,
            spent: row.total,
            remaining: row.remaining
          }
        }
        await storage.save({
          salaries: this.salaries,
          balances,
          categories: this.categories,
          expenses: this.expenses
        })
      } catch (err) {
        this.error = err.message || 'No se pudo guardar'
        throw err
      }
    },

    /** Limpieza explícita (al abrir Resumen, etc.). */
    purgeExpiredExpenses () {
      const beforeExp = this.expenses.length
      const beforeSal = Object.keys(this.salaries || {}).length
      this.expenses = keepVisibleExpenses(this.expenses)
      this.salaries = keepVisibleSalaries(this.salaries)
      if (
        this.expenses.length !== beforeExp ||
        Object.keys(this.salaries).length !== beforeSal
      ) {
        return this.persist()
      }
      return Promise.resolve(0)
    },

    setSalaryForMonth (monthKey, value) {
      const key = monthKey || currentMonthKey()
      if (!/^\d{4}-\d{2}$/.test(key)) {
        throw new Error('Mes inválido')
      }
      const n = Number(value)
      if (!Number.isFinite(n) || n < 0) {
        throw new Error('Ingresá un salario válido')
      }
      this.salaries = {
        ...this.salaries,
        [key]: n
      }
      return this.persist()
    },

    addCategory ({ name, color }) {
      const trimmed = String(name || '').trim()
      if (!trimmed) throw new Error('El nombre de la categoría es obligatorio')
      if (trimmed.length < 2) throw new Error('Usá al menos 2 caracteres')

      this.categories.push({
        id: crypto.randomUUID(),
        name: trimmed,
        color: color || '#455A64'
      })
      return this.persist()
    },

    updateCategory (id, { name, color }) {
      const index = this.categories.findIndex((c) => c.id === id)
      if (index < 0) throw new Error('Categoría no encontrada')

      const trimmed = String(name || '').trim()
      if (!trimmed) throw new Error('El nombre de la categoría es obligatorio')
      if (trimmed.length < 2) throw new Error('Usá al menos 2 caracteres')
      if (!/^#([0-9A-Fa-f]{6})$/.test(String(color || ''))) {
        throw new Error('Usá un color hex válido (#RRGGBB)')
      }

      this.categories[index] = {
        ...this.categories[index],
        name: trimmed,
        color
      }
      return this.persist()
    },

    deleteCategory (id) {
      const index = this.categories.findIndex((c) => c.id === id)
      if (index < 0) throw new Error('Categoría no encontrada')

      const usedBy = this.expenses.filter((e) => e.categoryId === id).length
      this.categories.splice(index, 1)
      // Los gastos quedan; se muestran como "Sin categoría"
      return this.persist().then(() => usedBy)
    },

    countExpensesByCategory (id) {
      return this.expenses.filter((e) => e.categoryId === id).length
    },

    addExpense ({ amount, categoryId, date, note }) {
      const value = validateExpensePayload(
        { amount, categoryId },
        (id) => !!this.categoryById(id)
      )

      this.expenses.push({
        id: crypto.randomUUID(),
        amount: value,
        categoryId,
        date: date || todayLocalISO(),
        note: String(note || '').trim(),
        createdAt: new Date().toISOString()
      })
      return this.persist()
    },

    updateExpense (id, { amount, categoryId, date, note }) {
      const index = this.expenses.findIndex((e) => e.id === id)
      if (index < 0) throw new Error('Gasto no encontrado')

      const value = validateExpensePayload(
        { amount, categoryId },
        (cid) => !!this.categoryById(cid)
      )

      this.expenses[index] = {
        ...this.expenses[index],
        amount: value,
        categoryId,
        date: date || this.expenses[index].date,
        note: String(note || '').trim()
      }
      return this.persist()
    },

    deleteExpense (id) {
      const index = this.expenses.findIndex((e) => e.id === id)
      if (index < 0) throw new Error('Gasto no encontrado')
      this.expenses.splice(index, 1)
      return this.persist()
    }
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useGastosStore, import.meta.hot))
}
