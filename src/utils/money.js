export function formatMoney (value, options = {}) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: options.compact ? 0 : 2,
    ...options
  }).format(Number(value || 0))
}

export function formatPercent (value) {
  return `${Math.round(Number(value || 0))}%`
}

/** Parsea YYYY-MM-DD en calendario local (evita el bug UTC de Date('YYYY-MM-DD')). */
export function parseLocalDate (dateValue) {
  if (dateValue == null || dateValue === '') return null

  if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateValue)) {
    const [y, m, d] = dateValue.slice(0, 10).split('-').map(Number)
    return new Date(y, m - 1, d)
  }

  const d = new Date(dateValue)
  return Number.isNaN(d.getTime()) ? null : d
}

export function monthKeyFromDate (dateValue) {
  if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateValue)) {
    const [y, m] = dateValue.slice(0, 10).split('-').map(Number)
    return `${y}-${String(m).padStart(2, '0')}`
  }

  const d = parseLocalDate(dateValue)
  if (!d) return null
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function formatMonthLabel (key) {
  if (!key) return 'Todos los meses'
  const [year, month] = String(key).split('-').map(Number)
  const date = new Date(year, month - 1, 1)
  return date.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
}

export function shiftMonthKey (key, delta) {
  const [year, month] = key.split('-').map(Number)
  const d = new Date(year, month - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function currentMonthKey () {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function todayLocalISO () {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Visible si aún no pasaron 6 meses desde la fecha del gasto.
 * Incluye gastos futuros. No borra del storage: solo deja de mostrarse.
 */
export function isExpenseVisible (dateValue, now = new Date()) {
  const expenseDate = parseLocalDate(dateValue)
  if (!expenseDate) return false

  const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  cutoff.setMonth(cutoff.getMonth() - 6)
  return expenseDate >= cutoff
}

export function compareLocalDates (a, b) {
  const da = parseLocalDate(a)
  const db = parseLocalDate(b)
  if (!da || !db) return 0
  return da - db
}
