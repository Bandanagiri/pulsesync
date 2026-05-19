'use client'
import { Avatar, Bar, Btn, Card, Chip, Ring, SectionHead, StatCard, sc } from '@/components/ui'
import { calcProgressScore } from '@/lib/scoring'
import Link from 'next/link'

export function EmployeeDashboard({ user, goals, checkIns, activeCycle }: any) {
  const approved = goals.filter((g: any) => g.status === 'APPROVED')
  const q2CIs = checkIns.filter((c: any) => c.cyclePhase === 'Q2')
  const avgScore = q2CIs.length
    ? q2CIs.reduce((a: number, c: any) => {
        const g = approved.find((g: any) => g.id === c.goalId)
        return a + (g ? calcProgressScore(g.uom, g.target, c.actualAchievement ?? 0) : 0)
      }, 0) / q2CIs.length
    : 0
  const onTrack = q2CIs.filter((c: any) => ['ON_TRACK', 'COMPLETED'].includes(c.status)).length
  const moods = q2CIs.map((c: any) => c.moodRating).filter(Boolean)
  const avgMood = moods.length ? moods.reduce((a: number, b: number) => a + b, 0) / moods.length : 0
  const MOODS = ['', '😔', '😐', '🙂', '😊', '🤩']

  return (
    <div className="anim">
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg,rgba(99,102,241,.12),rgba(139,92,246,.08),transparent)', border: '1px solid rgba(99,102,241,.18)', borderRadius: 24, padding: '32px 36px', marginBottom: 28, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: 36, top: '50%', transform: 'translateY(-50%)', opacity: .04, fontSize: 130, userSelect: 'none', pointerEvents: 'none', fontWeight: 900, fontFamily: 'Outfit,sans-serif', letterSpacing: '-8px' }}>PULSE</div>
        <div style={{ fontSize: 11, color: '#14b8a6', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', marginBottom: 8 }}>FY 2025-26 · Q2 Active Window</div>
        <h1 style={{ fontFamily: 'Outfit,sans-serif', fontSize: 36, fontWeight: 900, color: '#fff', letterSpacing: '-.05em', marginBottom: 6 }}>Hello, {user.name?.split(' ')[0]} 👋</h1>
        <p style={{ color: '#505078', fontSize: 14, marginBottom: 22 }}>{user.title} · {user.departmentName}</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/dashboard/checkins"><Btn v="primary" sz="sm" icon="✓">Submit Q2 Check-in</Btn></Link>
          <Link href="/dashboard/insights"><Btn v="ghost" sz="sm" icon="✦">AI Analysis</Btn></Link>
        </div>
      </div>

      {/* Active cycle banner */}
      {activeCycle && (
        <div style={{ background: 'rgba(20,184,166,.08)', border: '1px solid rgba(20,184,166,.2)', borderRadius: 14, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
          <span style={{ fontSize: 22 }}>🗓</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: '#fff', fontSize: 14, fontFamily: 'Outfit,sans-serif' }}>{activeCycle.name} check-in window is OPEN</div>
            <div style={{ color: '#505078', fontSize: 12, marginTop: 2 }}>
              {new Date(activeCycle.windowOpen).toLocaleDateString()} – {new Date(activeCycle.windowClose).toLocaleDateString()} · <span style={{ color: '#f59e0b' }}>{Math.max(0, Math.ceil((new Date(activeCycle.windowClose).getTime() - Date.now()) / 86400000))} days remaining</span>
            </div>
          </div>
          <Chip color="#14b8a6" dot>ACTIVE</Chip>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
        <div className="d1 anim hover-scale"><StatCard label="Active Goals" value={approved.length} sub="of 8 maximum" color="#6366f1" icon="◎" /></div>
        <div className="d2 anim hover-scale"><StatCard label="Q2 Avg Score" value={`${avgScore.toFixed(1)}%`} sub={avgScore >= 80 ? 'Excellent' : avgScore >= 50 ? 'On Track' : 'Needs Attention'} color={sc(avgScore)} icon="✦" /></div>
        <div className="d3 anim hover-scale"><StatCard label="On Track" value={`${onTrack}/${approved.length}`} sub="goals this quarter" color="#14b8a6" icon="↑" /></div>
        <div className="d4 anim hover-scale"><StatCard label="Mood Pulse" value={avgMood > 0 ? MOODS[Math.round(avgMood)] : '—'} sub={`Avg ${avgMood.toFixed(1)}/5 this quarter`} color="#a5b4fc" icon="♥" /></div>
      </div>

      {/* Goals + Ring */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 290px', gap: 16 }}>
        <Card className="d2 anim">
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 20, color: '#fff', marginBottom: 20 }}>Goal Progress — Q2</div>
          {approved.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <p style={{ color: '#505078', marginBottom: 16 }}>No approved goals yet.</p>
              <Link href="/dashboard/goals"><Btn v="primary" sz="sm" icon="+">Create Goals</Btn></Link>
            </div>
          ) : approved.map((g: any) => {
            const ci = q2CIs.find((c: any) => c.goalId === g.id)
            const score = ci ? calcProgressScore(g.uom, g.target, ci.actualAchievement ?? 0) : 0
            return (
              <div key={g.id} style={{ marginBottom: 20, paddingBottom: 20, borderBottom: '1px solid rgba(255,255,255,.055)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ flex: 1, minWidth: 0, marginRight: 12 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#e8e8ff', marginBottom: 3, lineHeight: 1.3 }}>{g.title}</div>
                    <div style={{ fontSize: 11.5, color: '#505078' }}>{g.thrustArea} · {g.weightage}% weight</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    {ci && <Chip color={sc(score)} size="xs">{score.toFixed(1)}%</Chip>}
                    <Chip color={ci ? '#14b8a6' : '#505078'} size="xs">{ci?.status?.replace('_', ' ') || 'NOT STARTED'}</Chip>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1 }}><Bar val={score} color={sc(score)} /></div>
                  <span style={{ fontSize: 11.5, color: '#505078', minWidth: 36, textAlign: 'right' }}>{score.toFixed(1)}%</span>
                </div>
              </div>
            )
          })}
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Card className="d3 anim glow-anim" style={{ padding: 22, display: 'flex', flexDirection: 'column', alignItems: 'center' }} glow>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: '#505078', marginBottom: 16 }}>Overall Q2 Score</div>
            <Ring pct={avgScore} size={112} stroke={9} color={sc(avgScore)}>
              <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 26, fontWeight: 800, color: sc(avgScore) }}>{avgScore.toFixed(1)}</span>
              <span style={{ fontSize: 10, color: '#505078', marginTop: 1 }}>%</span>
            </Ring>
            <div style={{ marginTop: 14, fontSize: 13, color: '#9898c8', textAlign: 'center' }}>
              Confidence: <span style={{ color: '#14b8a6', fontWeight: 700 }}>{avgScore >= 80 ? 'High' : avgScore >= 60 ? 'Medium' : 'Low'}</span>
            </div>
          </Card>

          <Card className="d4 anim" style={{ padding: 20 }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: '#505078', marginBottom: 14 }}>Quick Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <Link href="/dashboard/goals" style={{ textDecoration: 'none' }}><Btn v="secondary" full sz="sm" icon="◎">Manage Goals</Btn></Link>
              <Link href="/dashboard/checkins" style={{ textDecoration: 'none' }}><Btn v="secondary" full sz="sm" icon="✓">Check-in Form</Btn></Link>
              <Link href="/dashboard/insights" style={{ textDecoration: 'none' }}><Btn v="ghost" full sz="sm" icon="✦">AI Insights</Btn></Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
