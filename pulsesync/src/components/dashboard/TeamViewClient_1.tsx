'use client'
import { useState } from 'react'
import { Avatar, Bar, Card, Chip, Ring, SectionHead, sc } from '@/components/ui'
import { calcProgressScore } from '@/lib/scoring'

const MOODS = ['', '😔', '😐', '🙂', '😊', '🤩']

export function TeamViewClient({ team, goals, checkIns }: any) {
  const [sel, setSel] = useState<string | null>(null)

  return (
    <div className="anim">
      <SectionHead title="Team View" sub={`${team.length} direct reports · Q2 Performance`} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: 14 }}>
        {team.map((u: any, i: number) => {
          const uGoals = goals.filter((g: any) => g.employeeId === u.id)
          const uCIs = checkIns.filter((c: any) => uGoals.some((g: any) => g.id === c.goalId) && c.cyclePhase === 'Q2')
          const avg = uCIs.length
            ? uCIs.reduce((a: number, c: any) => {
                const g = uGoals.find((g: any) => g.id === c.goalId)
                return a + (g ? calcProgressScore(g.uom, g.target, c.actualAchievement ?? 0) : 0)
              }, 0) / uCIs.length
            : 0
          const moods = uCIs.map((c: any) => c.moodRating).filter(Boolean)
          const avgMood = moods.length ? moods.reduce((a: number, b: number) => a + b, 0) / moods.length : 0
          const expanded = sel === u.id

          return (
            <Card key={u.id} className={`d${Math.min(i + 1, 6)} anim hover-scale`} style={{ cursor: 'pointer' }}
              onClick={() => setSel(expanded ? null : u.id)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Avatar user={u} size={44} ring />
                  <div>
                    <div style={{ fontWeight: 700, color: '#e8e8ff', fontSize: 14, fontFamily: 'Outfit,sans-serif' }}>{u.name}</div>
                    <div style={{ fontSize: 11.5, color: '#505078' }}>{u.title}</div>
                  </div>
                </div>
                <Ring pct={avg} size={54} stroke={5} color={sc(avg)}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: sc(avg) }}>{Math.round(avg)}</span>
                </Ring>
              </div>
              <Bar val={avg} color={sc(avg)} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 12, color: '#505078' }}>
                <span>{uGoals.length} goals · {uCIs.length} check-ins</span>
                <span style={{ fontSize: 20 }}>{avgMood > 0 ? MOODS[Math.round(avgMood)] : '—'}</span>
              </div>
              {expanded && (
                <div className="anim-in" style={{ marginTop: 14, borderTop: '1px solid rgba(255,255,255,.055)', paddingTop: 14 }}>
                  {uGoals.map((g: any) => {
                    const ci = uCIs.find((c: any) => c.goalId === g.id)
                    const score = ci ? calcProgressScore(g.uom, g.target, ci.actualAchievement ?? 0) : 0
                    return (
                      <div key={g.id} style={{ marginBottom: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                          <span style={{ color: '#9898c8' }}>{g.title.slice(0, 34)}{g.title.length > 34 ? '…' : ''}</span>
                          <span style={{ fontWeight: 700, color: sc(score) }}>{score.toFixed(1)}%</span>
                        </div>
                        <Bar val={score} color={sc(score)} h={4} />
                      </div>
                    )
                  })}
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
