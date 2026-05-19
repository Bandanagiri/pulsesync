'use client'
import { Avatar, Bar, Btn, Card, Chip, Ring, SectionHead, StatCard, sc, statusC } from '@/components/ui'
import { calcProgressScore } from '@/lib/scoring'
import Link from 'next/link'

export function ManagerDashboard({ user, goals, checkIns, team, activeCycle }: any) {
  const pending = goals.filter((g: any) => g.status === 'SUBMITTED')
  const approved = goals.filter((g: any) => g.status === 'APPROVED')
  const q2CIs = checkIns.filter((c: any) => c.cyclePhase === 'Q2')

  const avgTeamScore = (() => {
    if (!q2CIs.length) return 0
    const scores = q2CIs.map((c: any) => {
      const g = approved.find((g: any) => g.id === c.goalId)
      return g ? calcProgressScore(g.uom, g.target, c.actualAchievement ?? 0) : 0
    })
    return scores.reduce((a: number, b: number) => a + b, 0) / scores.length
  })()

  const ciDone = team.filter((u: any) =>
    q2CIs.some((c: any) => {
      const g = goals.find((g: any) => g.id === c.goalId)
      return g?.employee?.id === u.id
    })
  ).length

  return (
    <div className="anim">
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg,rgba(20,184,166,.1),rgba(99,102,241,.08),transparent)', border: '1px solid rgba(20,184,166,.18)', borderRadius: 24, padding: '32px 36px', marginBottom: 28, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: 36, top: '50%', transform: 'translateY(-50%)', opacity: .04, fontSize: 120, userSelect: 'none', pointerEvents: 'none', fontWeight: 900, fontFamily: 'Outfit,sans-serif', letterSpacing: '-6px' }}>SYNC</div>
        <div style={{ fontSize: 11, color: '#14b8a6', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', marginBottom: 8 }}>Manager Dashboard</div>
        <h1 style={{ fontFamily: 'Outfit,sans-serif', fontSize: 34, fontWeight: 900, color: '#fff', letterSpacing: '-.04em', marginBottom: 6 }}>{user.name}</h1>
        <p style={{ color: '#505078', fontSize: 14, marginBottom: 20 }}>{user.title} · {user.departmentName} · {team.length} direct reports</p>
        {pending.length > 0 && (
          <Link href="/dashboard/approvals">
            <Btn v="amber" sz="sm" icon="⚠">Review {pending.length} Pending Approval{pending.length > 1 ? 's' : ''}</Btn>
          </Link>
        )}
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
        <div className="d1 anim hover-scale"><StatCard label="Team Size" value={team.length} sub="direct reports" color="#6366f1" icon="◈" /></div>
        <div className="d2 anim hover-scale"><StatCard label="Pending Approvals" value={pending.length} sub={pending.length > 0 ? 'needs review' : 'all caught up'} color={pending.length > 0 ? '#f59e0b' : '#10b981'} icon="⊞" /></div>
        <div className="d3 anim hover-scale"><StatCard label="Avg Team Score" value={`${avgTeamScore.toFixed(1)}%`} sub="Q2 performance" color={sc(avgTeamScore)} icon="✦" /></div>
        <div className="d4 anim hover-scale"><StatCard label="Check-ins Done" value={`${ciDone}/${team.length}`} sub="Q2 submitted" color="#14b8a6" icon="✓" /></div>
      </div>

      {/* Team matrix */}
      <Card className="d2 anim">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 20, color: '#fff' }}>Team Performance Matrix — Q2</div>
          <Link href="/dashboard/team"><Btn v="ghost" sz="sm">View All →</Btn></Link>
        </div>
        <table>
          <thead>
            <tr>
              <th>Employee</th><th>Goals</th><th>Q2 Score</th><th>Check-in</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {team.map((u: any) => {
              const uGoals = approved.filter((g: any) => g.employee?.id === u.id)
              const uCIs = q2CIs.filter((c: any) => uGoals.some((g: any) => g.id === c.goalId))
              const avg = uCIs.length
                ? uCIs.reduce((a: number, c: any) => {
                    const g = uGoals.find((g: any) => g.id === c.goalId)
                    return a + (g ? calcProgressScore(g.uom, g.target, c.actualAchievement ?? 0) : 0)
                  }, 0) / uCIs.length
                : 0
              return (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar user={u} size={30} />
                      <div>
                        <div style={{ fontWeight: 600, color: '#e8e8ff', fontSize: 13 }}>{u.name}</div>
                        <div style={{ fontSize: 11, color: '#2a2a50' }}>{u.title}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: '#9898c8' }}>{uGoals.length}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 80 }}><Bar val={avg} color={sc(avg)} /></div>
                      <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 13, fontWeight: 700, color: sc(avg) }}>{avg.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td><Chip color={uCIs.length > 0 ? '#10b981' : '#f59e0b'} size="xs" dot>{uCIs.length > 0 ? 'Submitted' : 'Pending'}</Chip></td>
                  <td><Chip color={sc(avg)} size="xs">{avg >= 80 ? 'Strong' : avg >= 60 ? 'On Track' : avg > 0 ? 'At Risk' : 'Not Started'}</Chip></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
