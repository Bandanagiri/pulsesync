'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { Avatar, Bar, Btn, Card, Chip, SectionHead, sc, statusC } from '@/components/ui'
import { calcProgressScore } from '@/lib/scoring'

const MOODS = ['', '😔', '😐', '🙂', '😊', '🤩']

export function MgrCheckInsClient({ user, team, goals, checkIns }: any) {
  const [comments, setComments] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState<string | null>(null)

  const saveComment = async (userId: string) => {
    const uGoals = goals.filter((g: any) => g.employeeId === userId)
    const uCIs = checkIns.filter((c: any) => uGoals.some((g: any) => g.id === c.goalId) && c.cyclePhase === 'Q2')
    if (!uCIs.length) { toast.error('No Q2 check-ins found for this employee'); return }
    setSaving(userId)
    try {
      const res = await fetch('/api/checkins', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkInId: uCIs[0].id, managerComment: comments[userId] || '' }),
      })
      if (!res.ok) throw new Error()
      toast.success('Check-in comment saved')
    } catch { toast.error('Failed to save comment') }
    setSaving(null)
  }

  return (
    <div className="anim">
      <SectionHead title="Check-ins" sub={`Review team progress and add structured feedback · ${team.length} reports`} />
      {team.map((u: any) => {
        const uGoals = goals.filter((g: any) => g.employeeId === u.id)
        const uCIs = checkIns.filter((c: any) => uGoals.some((g: any) => g.id === c.goalId) && c.cyclePhase === 'Q2')
        const avg = uCIs.length
          ? uCIs.reduce((a: number, c: any) => {
              const g = uGoals.find((g: any) => g.id === c.goalId)
              return a + (g ? calcProgressScore(g.uom, g.target, c.actualAchievement ?? 0) : 0)
            }, 0) / uCIs.length
          : 0
        return (
          <Card key={u.id} style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar user={u} size={42} ring />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: '#e8e8ff', fontFamily: 'Outfit,sans-serif' }}>{u.name}</div>
                  <div style={{ fontSize: 12, color: '#505078' }}>{u.title} · {u.department?.name}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 24, fontWeight: 800, color: sc(avg) }}>{avg.toFixed(1)}%</span>
                <Chip color={uCIs.length > 0 ? '#10b981' : '#f59e0b'} size="xs" dot>{uCIs.length > 0 ? 'Submitted' : 'Pending'}</Chip>
              </div>
            </div>

            {uGoals.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <table>
                  <thead><tr><th>Goal</th><th>Target</th><th>Actual</th><th>Score</th><th>Status</th><th>Mood</th></tr></thead>
                  <tbody>
                    {uGoals.map((g: any) => {
                      const ci = uCIs.find((c: any) => c.goalId === g.id)
                      const score = ci ? calcProgressScore(g.uom, g.target, ci.actualAchievement ?? 0) : null
                      return (
                        <tr key={g.id}>
                          <td style={{ color: '#e8e8ff', fontWeight: 500 }}>{g.title}</td>
                          <td style={{ fontFamily: 'Fira Code,monospace', fontSize: 12.5, color: '#9898c8' }}>{g.target}</td>
                          <td style={{ fontFamily: 'Fira Code,monospace', fontSize: 12.5, color: '#9898c8' }}>{ci ? ci.actualAchievement : '—'}</td>
                          <td>{score !== null ? <Chip color={sc(score)} size="xs">{score.toFixed(1)}%</Chip> : <span style={{ color: '#2a2a50' }}>—</span>}</td>
                          <td><Chip color={statusC(ci?.status || 'NOT_STARTED')} size="xs">{ci?.status?.replace('_', ' ') || 'NOT STARTED'}</Chip></td>
                          <td style={{ fontSize: 18 }}>{ci?.moodRating ? MOODS[ci.moodRating] : '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
                Structured Check-in Comment
              </label>
              <textarea value={comments[u.id] || ''} onChange={e => setComments(p => ({ ...p, [u.id]: e.target.value }))}
                placeholder="Document discussion points, achievements, blockers, and next-quarter focus areas…"
                rows={3} style={{ resize: 'none', marginBottom: 10 }} />
              <Btn v="primary" sz="sm" onClick={() => saveComment(u.id)} disabled={saving === u.id}>
                {saving === u.id ? 'Saving…' : 'Save Comment'}
              </Btn>
            </div>
          </Card>
        )
      })}
      {team.length === 0 && (
        <div style={{ textAlign: 'center', padding: '64px 0', color: '#505078' }}>
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 19, color: '#9898c8' }}>No direct reports</div>
        </div>
      )}
    </div>
  )
}
