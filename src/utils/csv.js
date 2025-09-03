export function toCsv(rows, columns) {
  const header = columns.map(c => escapeCsv(c.label || c.key)).join(',')
  const data = rows.map(r => columns.map(c => escapeCsv(getValue(r, c.key))).join(',')).join('\n')
  return `${header}\n${data}`
}

function getValue(obj, path) {
  const parts = String(path).split('.')
  let cur = obj
  for (const p of parts) {
    cur = cur?.[p]
  }
  return cur == null ? '' : String(cur)
}

function escapeCsv(value) {
  const v = String(value).replace(/"/g, '""')
  if (/[",\n]/.test(v)) return `"${v}"`
  return v
}

export function downloadCsv(filename, csv) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
