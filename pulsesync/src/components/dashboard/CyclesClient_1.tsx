'use client'
// Cycles Page
import { useState } from 'react'
import { toast } from 'sonner'
import { Btn, Card, Chip, SectionHead } from '@/components/ui'

export function CyclesClient({ initialCycles }: { initialCycles: any[] }) {
  const [cycles, setCycles] = useState(initialCycles)
  const [editing, setEditing] = useState<string | null>(null)
  const [editData, setEditData] = useState<any>({})
  const [saving, setSaving] = useState(false)

  const save = async (id: string) => {
    setSaving(true)
    try {
      const res = await fetch('/api/cycles', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...editData[id] }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      setCycles(prev => prev.map(c => c.id === id ? { ...c, ...editData[id] } : c))
      setEditing(null)
      toast.success('Cycle updated. Change logged to audit trail.')
    } catch { toast.error('Failed to update') }
    setSaving(false)
  }

  const toggle = async (id: string, current: boolean) => {
    try {
      const res = await fetch('/api/cycles', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: !current }),
      })
      if (!res.ok) throw new Error()
      setCycles(prev => prev.map(c => ({ ...c, isActive: c.id === id ? !current : false })))
      toast.success(current ? 'Cycle deactivated' : 'Cycle activated as current window')
    } catch { toast.error('Failed to update') }
  }

  const phaseColors: any = { GOAL_SETTING: '#6366f1', Q1: '#14b8a6', Q2: '#10b981', Q3: '#f59e0b', Q4: '#f43f5e' }

  return (
    <div className="anim">
      <SectionHead title="Cycle Management" sub="Configure goal-setting and check-in windows — changes are audit logged" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {cycles.map((c, i) => (
          <Card key={c.id} className={`d${Math.min(i + 1, 6)} anim`} style={{ border: c.isActive ? '1px solid rgba(20,184,166,.28)' : undefined }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontFamily: 'Instrument Serif,serif', fontSize: 17, color: '#fff' }}>{c.name}</span>
                  {c.isActive && <Chip color="#14b8a6" size="xs" dot>ACTIVE</Chip>}
                  <Chip color={phaseColors[c.phase] || '#6366f1'} size="xs">{c.phase}</Chip>
                </div>
                {editing === c.id ? (
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <div>
                      <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', display: 'block', marginBottom: 6 }}>Window Opens</label>
                      <input type="date" defaultValue={c.windowOpen.slice(0, 10)}
                        onChange={e => setEditData((p: any) => ({ ...p, [c.id]: { ...p[c.id], windowOpen: new Date(e.target.value).toISOString() } }))}
                        style={{ width: 170 }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', display: 'block', marginBottom: 6 }}>Window Closes</label>
                      <input type="date" defaultValue={c.windowClose.slice(0, 10)}
                        onChange={e => setEditData((p: any) => ({ ...p, [c.id]: { ...p[c.id], windowClose: new Date(e.target.value).toISOString() } }))}
                        style={{ width: 170 }} />
                    </div>
                    <Btn v="success" sz="sm" onClick={() => save(c.id)} disabled={saving}>Save</Btn>
                    <Btn v="ghost" sz="sm" onClick={() => setEditing(null)}>Cancel</Btn>
                  </div>
                ) : (
                  <div style={{ fontSize: 13, color: '#505078' }}>
                    Opens: <span style={{ color: '#9898c8' }}>{new Date(c.windowOpen).toLocaleDateString()}</span>
                    {' · '}Closes: <span style={{ color: '#9898c8' }}>{new Date(c.windowClose).toLocaleDateString()}</span>
                    {' · '}Year: <span style={{ color: '#9898c8' }}>{c.year}</span>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, marginLeft: 16 }}>
                <Btn v="ghost" sz="sm" onClick={() => setEditing(editing === c.id ? null : c.id)}>
                  {editing === c.id ? 'Cancel' : 'Edit Dates'}
                </Btn>
                <Btn v={c.isActive ? 'danger' : 'teal'} sz="sm" onClick={() => toggle(c.id, c.isActive)}>
                  {c.isActive ? 'Deactivate' : 'Set Active'}
                </Btn>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
