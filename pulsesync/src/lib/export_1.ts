import ExcelJS from 'exceljs'

export async function generateExcelReport(rows: Array<Record<string, any>>): Promise<Buffer> {
  const wb = new ExcelJS.Workbook()
  wb.creator = 'PulseSync AI'
  wb.created = new Date()

  const ws = wb.addWorksheet('Achievement Report', {
    pageSetup: { paperSize: 9, orientation: 'landscape' },
  })

  // Header row style
  ws.columns = [
    { header: 'Employee', key: 'employee', width: 20 },
    { header: 'Department', key: 'department', width: 16 },
    { header: 'Goal Title', key: 'title', width: 40 },
    { header: 'Thrust Area', key: 'thrustArea', width: 22 },
    { header: 'UoM', key: 'uom', width: 16 },
    { header: 'Target', key: 'target', width: 14 },
    { header: 'Q1 Actual', key: 'q1Actual', width: 14 },
    { header: 'Q2 Actual', key: 'q2Actual', width: 14 },
    { header: 'Q3 Actual', key: 'q3Actual', width: 14 },
    { header: 'Q4 Actual', key: 'q4Actual', width: 14 },
    { header: 'Score %', key: 'score', width: 12 },
    { header: 'Status', key: 'status', width: 14 },
  ]

  const headerRow = ws.getRow(1)
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF6366F1' } }
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' }
  headerRow.height = 24

  rows.forEach((row, i) => {
    const r = ws.addRow(row)
    r.fill = {
      type: 'pattern', pattern: 'solid',
      fgColor: { argb: i % 2 === 0 ? 'FFF8F7FF' : 'FFFFFFFF' },
    }
    r.alignment = { vertical: 'middle' }
    r.font = { size: 10 }
  })

  ws.autoFilter = { from: 'A1', to: 'L1' }

  const buffer = await wb.xlsx.writeBuffer()
  return Buffer.from(buffer)
}

export function generateCSV(rows: Array<Record<string, any>>): string {
  if (rows.length === 0) return ''
  const headers = Object.keys(rows[0])
  const lines = [
    headers.map(h => `"${h}"`).join(','),
    ...rows.map(row => headers.map(h => `"${row[h] ?? ''}"`).join(',')),
  ]
  return lines.join('\n')
}
