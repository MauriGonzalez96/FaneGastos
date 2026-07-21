import * as XLSX from 'xlsx'
import { expensesToCsv, downloadCsv } from '@/utils/csv'

function buildRows (expenses, categoryById) {
  return expenses.map((expense) => ({
    Fecha: expense.date,
    Monto: Number(expense.amount || 0),
    Categoría: categoryById(expense.categoryId)?.name || '',
    Nota: expense.note || '',
    Id: expense.id
  }))
}

export function expensesToExcelBlob (expenses, categoryById) {
  const rows = buildRows(expenses, categoryById)
  const sheet = XLSX.utils.json_to_sheet(rows.length ? rows : [
    { Fecha: '', Monto: '', Categoría: '', Nota: '', Id: '' }
  ])

  sheet['!cols'] = [
    { wch: 12 },
    { wch: 14 },
    { wch: 16 },
    { wch: 32 },
    { wch: 36 }
  ]

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Gastos')
  return XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
}

export function downloadExcel (filename, expenses, categoryById) {
  const data = expensesToExcelBlob(expenses, categoryById)
  const blob = new Blob([data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`
  link.click()
  URL.revokeObjectURL(url)
}

export function exportExpensesCsv (filename, expenses, categoryById) {
  const csv = expensesToCsv(expenses, categoryById)
  downloadCsv(filename.endsWith('.csv') ? filename : `${filename}.csv`, csv)
}

export function exportExpensesExcel (filename, expenses, categoryById) {
  downloadExcel(filename, expenses, categoryById)
}
