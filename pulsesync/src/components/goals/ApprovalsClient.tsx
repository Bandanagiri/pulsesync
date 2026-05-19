'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { Avatar, Bar, Btn, Card, Chip, SectionHead, sc, statusC } from '@/components/ui'

const UOM_LABELS: any = { NUMERIC_MIN: 'Numeric Min ↑', NUMERIC_MAX: 'Numeric Max ↓', TIMELINE: 'Timeline', ZERO: 'Zero-based' }

export function ApprovalsClient({ user, initialPending }: { user: any; initialPending: any[] }) {
  const [pending, setPending] = useState(initialPending)
  const [edits, setEdits] = useState<Record<string, { target?: number; weightage?: number }>>({})
  const [comments, setComments] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState<string | null>(null)

  const grouped = Array.from(
    pending.reduce((map, g) => {
      const uid = g.employee.id
      if (!map.has(uid)) map.set(uid, { emp: g.employee, goals: [] })
      map.get(uid).goals.push(g)
      return map
    }, new Map<string, { emp: any; goals: any[] }>()).values()
  )

  const doApprove = async (goalIds: string[], action: 'APPROVED' | 'REJECTED' | 'RETURNED', comment?: string) => {
    const key = goalIds.join(',')
    setLoading(key)
    try {
      const res = await fetch('/api/goals/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goalIds, action, comment, edits: Object.fromEntries(goalIds.map(id => [id, edits[id] || {}])) }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error || 'Action failed'); return }
      setPending(prev => prev.filter(g => !goalIds.includes(g.id)))
      const msgs: any = { APPROVED: `✓ ${goalIds.length} goal(s) approved!`, REJECTED: 'Goal rejected', RETURNED: 'Returned for rework' }
      toast.success(msgs[action])
    } catch { toast.error('Request failed') }
    setLoading(null)
  }

  if (pending.length === 0) return (
    <div className="anim">
      <SectionHead title="Approvals" sub="Goal sheet review queue" />
      <div style={{ textAlign: 'center', padding: '64px 24px' }}>
        <div style={{ fontSize: 44, opacity: .2, filter: 'grayscale(1)', marginBottom: 14 }}>✓</div>
        <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 20, color: '#9898c8' }}>All caught up!</div>
        <div style={{ fontSize: 13, color: '#505078', marginTop: 5 }}>No pending goal approvals</div>
      </div>
    </div>
  )

  return (
    <div className="anim">
      <SectionHead title="Approvals" sub={`${pending.length} goal(s) awaiting your review`} />
      {(grouped as any[]).map(({ emp, goals: empGoals }) => {
        const editedWt = empGoals.reduce((a: number, g: any) => a + (edits[g.id]?.weightage ?? g.weightage), 0)
        const wtValid = Math.round(editedWt) === 100
        const isLoading = loading === empGoals.map((g: any) => g.id).join(',')

        return (
          <Card key={emp.id} style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar user={emp} size={42} ring />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: '#e8e8ff', fontFamily: 'Outfit,sans-serif' }}>{emp.name}</div>
                  <div style={{ fontSize: 12, color: '#505078' }}>{emp.department?.name} · {empGoals.length} goal(s) submitted</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Btn v="success" sz="sm" onClick={() => doApprove(empGoals.map((g: any) => g.id), 'APPROVED')} disabled={!wtValid || !!loading} icon="✓">
                  {isLoading ? 'Approving…' : 'Approve All'}
                </Btn>
              </div>
            </div>

            {/* Weightage check */}
            <div style={{ background: wtValid ? 'rgba(16,185,129,.1)' : 'rgba(244,63,94,.1)', border: `1px solid ${wtValid ? 'rgba(16,185,129,.25)' : 'rgba(244,63,94,.25)'}`, borderRadius: 10, padding: '8px 14px', fontSize: 12.5, color: wtValid ? '#10b981' : '#f43f5e', marginBottom: 14 }}>
              Total Weightage: {editedWt}% {wtValid ? '✓ Valid' : '✕ Must equal exactly 100%'}
            </div>

            <div style={{ overflowX: 'auto', marginBottom: 16 }}>
              <table>
                <thead>
                  <tr><th>Goal</th><th>Thrust</th><th>UoM</th><th>Target</th><th>Weightage</th><th>SMART</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {empGoals.map((g: any) => (
                    <tr key={g.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#e8e8ff', fontSize: 13.5 }}>{g.title}</div>
                        <div style={{ fontSize: 11, color: '#2a2a50', marginTop: 2 }}>{g.description?.slice(0, 60)}{g.description?.length > 60 ? '…' : ''}</div>
                      </td>
                      <td><Chip color="#6366f1" size="xs">{g.thrustArea}</Chip></td>
                      <td><Chip color="#14b8a6" size="xs">{UOM_LABELS[g.uom]}</Chip></td>
                      <td>
                        <input type="number" defaultValue={g.target}
                          onChange={e => setEdits(p => ({ ...p, [g.id]: { ...p[g.id], target: parseFloat(e.target.value) } }))}
                          style={{ width: 100 }} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <input type="number" min={10} max={100} defaultValue={g.weightage}
                            onChange={e => setEdits(p => ({ ...p, [g.id]: { ...p[g.id], weightage: parseInt(e.target.value) } }))}
                            style={{ width: 64 }} />
                          <span style={{ color: '#505078', fontSize: 12 }}>%</span>
                        </div>
                      </td>
                      <td>
                        {g.aiInsights?.[0]?.score
                          ? <Chip color={sc(g.aiInsights[0].score)} size="xs">{Math.round(g.aiInsights[0].score)}</Chip>
                          : <span style={{ color: '#2a2a50' }}>—</span>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 5 }}>
                          <Btn v="success" sz="xs" onClick={() => doApprove([g.id], 'APPROVED')} disabled={!!loading}>✓</Btn>
                          <Btn v="amber" sz="xs" onClick={() => {
                            if (!comments[emp.id]?.trim()) { toast.error('Comment required for rework'); return }
                            doApprove([g.id], 'RETURNED', comments[emp.id])
                          }} disabled={!!loading}>↩</Btn>
                          <Btn v="danger" sz="xs" onClick={() => {
                            if (!comments[emp.id]?.trim()) { toast.error('Comment required for rejection'); return }
                            doApprove([g.id], 'REJECTED', comments[emp.id])
                          }} disabled={!!loading}>✕</Btn>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
                Manager Comment <span style={{ color: '#505078', fontWeight: 400 }}>(required for rejection/rework)</span>
              </label>
              <textarea value={comments[emp.id] || ''} onChange={e => setComments(p => ({ ...p, [emp.id]: e.target.value }))}
                placeholder="Add feedback for the employee…" rows={2} style={{ resize: 'none' }} />
            </div>
          </Card>
        )
      })}
    </div>
  )
}
