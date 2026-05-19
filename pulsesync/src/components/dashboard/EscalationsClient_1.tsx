'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { Avatar, Btn, Card, Chip, SectionHead } from '@/components/ui'

const LEVEL_COLORS: any = { EMPLOYEE: '#6366f1', MANAGER: '#f59e0b', SKIP_LEVEL: '#f43f5e', HR: '#d946ef' }
const TYPE_LABELS: any = { GOAL_SUBMISSION: 'Goal Submission', APPROVAL: 'Approval', CHECKIN: 'Check-in' }

export function EscalationsClient({ initialEscalations }: { initialEscalations: any[] }) {
  const [escalations, setEscalations] = useState(initialEscalations)
  const [rules, setRules] = useState({ goalSubmission: 5, approval: 3, checkIn: 7 })
  const [resolving, setResolving] = useState<string | null>(null)

  const resolve = async (id: string) => {
    setResolving(id)
    try {
      const res = await fetch('/api/escalations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'resolve' }),
      })
      if (!res.ok) throw new Error()
      setEscalations(prev => prev.map(e => e.id === id ? { ...e, status: 'RESOLVED', resolvedAt: new Date().toISOString() } : e))
      toast.success('Escalation resolved')
    } catch { toast.error('Failed to resolve') }
    setResolving(null)
  }

  const open = escalations.filter(e => e.status === 'OPEN')
  const resolved = escalations.filter(e => e.status === 'RESOLVED')

  return (
    <div className="anim">
      <SectionHead title="Escalations" sub={`${open.length} open · ${resolved.length} resolved`} />

      {/* Rules Config */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 17, color: '#fff', marginBottom: 18 }}>Escalation Rules Configuration</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
          {[
            { label: 'Goal Submission (days after cycle opens)', key: 'goalSubmission' as const },
            { label: 'Manager Approval (days after submission)', key: 'approval' as const },
            { label: 'Check-in Deadline (days after window open)', key: 'checkIn' as const },
          ].map(r => (
            <div key={r.key}>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', letterSpacing: '.07em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>{r.label}</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input type="number" value={rules[r.key]} onChange={e => { setRules(p => ({ ...p, [r.key]: parseInt(e.target.value) })); toast.info('Rule updated') }} style={{ width: 80 }} min={1} />
                <span style={{ fontSize: 12, color: '#505078' }}>days</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Open escalations */}
      {open.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#f43f5e', letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 12 }}>Open ({open.length})</div>
          <Card style={{ padding: 0, overflow: 'hidden', border: '1px solid rgba(244,63,94,.15)' }}>
            <table>
              <thead><tr><th>Type</th><th>Employee</th><th>Escalation Level</th><th>Triggered</th><th>Action</th></tr></thead>
              <tbody>
                {open.map(e => (
                  <tr key={e.id}>
                    <td><Chip color="#6366f1" size="xs">{TYPE_LABELS[e.type] || e.type}</Chip></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Avatar user={e.user} size={28} />
                        <div>
                          <div style={{ fontWeight: 600, color: '#e8e8ff', fontSize: 13 }}>{e.user?.name}</div>
                          <div style={{ fontSize: 11, color: '#2a2a50' }}>{e.user?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><Chip color={LEVEL_COLORS[e.currentLevel] || '#6366f1'} size="xs" dot>{e.currentLevel?.replace('_', ' ')}</Chip></td>
                    <td style={{ fontFamily: 'Fira Code,monospace', fontSize: 11.5, color: '#505078' }}>
                      {new Date(e.triggeredAt).toLocaleDateString()}
                    </td>
                    <td>
                      <Btn v="success" sz="xs" onClick={() => resolve(e.id)} disabled={resolving === e.id}>
                        {resolving === e.id ? 'Resolving…' : 'Resolve'}
                      </Btn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* Resolved escalations */}
      {resolved.length > 0 && (
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#10b981', letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 12 }}>Resolved ({resolved.length})</div>
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            <table>
              <thead><tr><th>Type</th><th>Employee</th><th>Level</th><th>Triggered</th><th>Resolved</th></tr></thead>
              <tbody>
                {resolved.map(e => (
                  <tr key={e.id} style={{ opacity: .6 }}>
                    <td><Chip color="#10b981" size="xs">{TYPE_LABELS[e.type] || e.type}</Chip></td>
                    <td style={{ color: '#9898c8', fontSize: 13 }}>{e.user?.name}</td>
                    <td><Chip color="#505078" size="xs">{e.currentLevel?.replace('_', ' ')}</Chip></td>
                    <td style={{ fontFamily: 'Fira Code,monospace', fontSize: 11.5, color: '#505078' }}>{new Date(e.triggeredAt).toLocaleDateString()}</td>
                    <td style={{ fontFamily: 'Fira Code,monospace', fontSize: 11.5, color: '#10b981' }}>{e.resolvedAt ? new Date(e.resolvedAt).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {escalations.length === 0 && (
        <div style={{ textAlign: 'center', padding: '64px 0', color: '#505078' }}>
          <div style={{ fontSize: 44, opacity: .2, marginBottom: 14 }}>▲</div>
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 19, color: '#9898c8' }}>No escalations</div>
          <div style={{ fontSize: 13, marginTop: 5 }}>All workflows are on track</div>
        </div>
      )}
    </div>
  )
}
