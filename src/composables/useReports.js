import { buildReportRows } from '../utils/reportRows.js'

export function useReports({ notify, sales, expenses }) {
  function exportReport() {
    const rows = buildReportRows(sales.value, expenses.value)
    const blob = new Blob(
        [
          '\uFEFF' +
            rows
              .map((r) => r.map((c) => '"' + String(c).replaceAll('"', '""') + '"').join(';'))
              .join('\r\n'),
        ],
        { type: 'text/csv;charset=utf-8' },
      ),
      url = URL.createObjectURL(blob),
      a = document.createElement('a')
    a.href = url
    a.download = 'laporan-sumber-rejeki.csv'
    a.click()
    URL.revokeObjectURL(url)
    notify('Laporan CSV untuk Excel berhasil diekspor.')
  }

  return { exportReport }
}
