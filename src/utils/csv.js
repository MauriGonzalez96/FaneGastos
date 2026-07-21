function escapeCsv (value) {
  const text = String(value ?? '')
  if (/[",\n;]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function expensesToCsv (expenses, categoryById) {
  const header = ['id', 'fecha', 'monto', 'categoria', 'nota']
  const lines = [header.join(';')]

  for (const expense of expenses) {
    lines.push([
      escapeCsv(expense.id),
      escapeCsv(expense.date),
      escapeCsv(Number(expense.amount || 0).toFixed(2)),
      escapeCsv(categoryById(expense.categoryId)?.name || ''),
      escapeCsv(expense.note || '')
    ].join(';'))
  }

  return `\uFEFF${lines.join('\n')}`
}

export function downloadCsv (filename, content) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
