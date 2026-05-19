'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { Bar, Btn, Card, Chip, SectionHead, sc, statusC } from '@/components/ui'
import { calcProgressScore } from '@/lib/scoring'

export function ReportsClient({ initialGoals, depts, userRole }: { initialGoals: any[]; depts: string[]; userRole: string }) {
  const [filters, setFilters] = useState({ dept: 'All', status: 'All' })
  const [exporting, setExporting] = useState<'csv' | 'excel' | null>(null)

  const rows = initialGoals.filter(g => {
    if (filters.dept !== 'All' && g.employee?.department?.name !== filters.dept) return false
    if (filters.status !== 'All' && g.status !== filters.status) return false
    return true
  }).map(g => {
    const q1 = g.checkIns.find((c: any) => c.cyclePhase === 'Q1')
    const q2 = g.checkIns.find((c: any) => c.cyclePhase === 'Q2')
    const q3 = g.checkIns.find((c: any) => c.cyclePhase === 'Q3')
    const q4 = g.checkIns.find((c: any) => c.cyclePhase === 'Q4')
    const latest = q4 || q3 || q2 || q1
    const score = latest?.actualAchievement != null ? calcProgressScore(g.uom, g.target, latest.actualAchievement) : null
    return { g, q1, q2, q3, q4, score }
  })

  const exportReport = async (format: 'csv' | 'excel') => {
    setExporting(format)
    try {
      const params = new URLSearchParams({
        format,
        ...(filters.dept !== 'All' ? { dept: filters.dept } : {}),
        ...(filters.status !== 'All' ? { status: filters.status } : {}),
      })
      const res = await fetch(`/api/reports?${params}`)
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `PulseSync_Report.${format === 'excel' ? 'xlsx' : 'csv'}`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`Report exported as ${format.toUpperCase()}`)
    } catch { toast.error('Export failed') }
    setExporting(null)
  }

  const UOM_LABELS: any = { NUMERIC_MIN: 'Min ↑', NUMERIC_MAX: 'Max ↓', TIMELINE: 'Timeline', ZERO: 'Zero' }

  return (
    <div className="anim">
      <SectionHead
        title="Reports & Export"
        sub={`${rows.length} records`}
        right={
          <div style={{ display: 'flex', gap: 10 }}>
            <Btn v="secondary" sz="sm" onClick={() => exportReport('csv')} disabled={!!exporting} icon="↓">
              {exporting === 'csv' ? 'Generating…' : 'Export CSV'}
            </Btn>
            <Btn v="primary" sz="sm" onClick={() => exportReport('excel')} disabled={!!exporting} icon="↓">
              {exporting === 'excel' ? 'Generating…' : 'Export Excel'}
            </Btn>
          </div>
        }
      />

      {/* Filters */}
      <Card style={{ marginBottom: 16, padding: '16px 22px' }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ minWidth: 180 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Department</label>
            <select value={filters.dept} onChange={e => setFilters(f => ({ ...f, dept: e.target.value }))}>
              <option value="All">All Departments</option>
              {depts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div style={{ minWidth: 160 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Status</label>
            <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
              {['All', 'DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </Card>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 20 }}>
        {[
          { l: 'Total Records', v: rows.length, c: '#6366f1' },
          { l: 'Approved', v: rows.filter(r => r.g.status === 'APPROVED').length, c: '#10b981' },
          { l: 'Avg Score', v: (() => { const s = rows.filter(r => r.score != null).map(r => r.score!); return s.length ? `${(s.reduce((a,b)=>a+b,0)/s.length).toFixed(1)}%` : '—' })(), c: '#14b8a6' },
          { l: 'Q2 Check-ins', v: rows.filter(r => r.q2).length, c: '#f59e0b' },
        ].map(s => (
          <Card key={s.l} style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#505078', letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 8 }}>{s.l}</div>
            <div style={{ fontFamily: 'Outfit,sans-serif', fontSize: 28, fontWeight: 800, color: s.c }}>{s.v}</div>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card style={{ padding: 0, overflow: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th>Employee</th><th>Dept</th><th>Goal Title</th><th>Thrust Area</th>
              <th>UoM</th><th>Target</th><th>Q1</th><th>Q2</th><th>Q3</th><th>Q4</th><th>Score</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ g, q1, q2, q3, q4, score }, i) => (
              <tr key={g.id}>
                <td style={{ fontWeight: 600, color: '#e8e8ff', fontSize: 13 }}>{g.employee?.name}</td>
                <td style={{ color: '#505078', fontSize: 12 }}>{g.employee?.department?.name}</td>
                <td style={{ color: '#9898c8', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.title}</td>
                <td><Chip color="#6366f1" size="xs">{g.thrustArea}</Chip></td>
                <td style={{ fontSize: 12, color: '#505078' }}>{UOM_LABELS[g.uom]}</td>
                <td style={{ fontFamily: 'Fira Code,monospace', fontSize: 12.5, color: '#9898c8' }}>{g.target}</td>
                {[q1, q2, q3, q4].map((ci, qi) => (
                  <td key={qi} style={{ fontFamily: 'Fira Code,monospace', fontSize: 12, color: ci ? '#9898c8' : '#2a2a50' }}>
                    {ci?.actualAchievement ?? '—'}
                  </td>
                ))}
                <td>{score != null ? <Chip color={sc(score)} size="xs">{score.toFixed(1)}%</Chip> : <span style={{ color: '#2a2a50' }}>—</span>}</td>
                <td><Chip color={statusC(g.status)} size="xs">{g.status}</Chip></td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={12} style={{ textAlign: 'center', padding: '40px 0', color: '#505078' }}>No records match the current filters</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
