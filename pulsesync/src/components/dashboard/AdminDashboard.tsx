'use client'
import { Bar, Btn, Card, Chip, Avatar, StatCard, sc, statusC } from '@/components/ui'
import { calcProgressScore } from '@/lib/scoring'
import Link from 'next/link'

export function AdminDashboard({ user, users, goals, checkIns, openEscalations, activeCycle }: any) {
  const emps = users.filter((u: any) => u.role === 'EMPLOYEE')
  const total = emps.length
  const submitted = goals.filter((g: any) => ['SUBMITTED', 'APPROVED'].includes(g.status)).length
  const totalGoals = goals.length
  const approved = goals.filter((g: any) => g.status === 'APPROVED').length
  const q2CIs = checkIns.filter((c: any) => c.cyclePhase === 'Q2').length
  const subPct = totalGoals ? Math.round((submitted / totalGoals) * 100) : 0
  const appPct = totalGoals ? Math.round((approved / totalGoals) * 100) : 0
  const ciPct = approved ? Math.round((q2CIs / approved) * 100) : 0

  return (
    <div className="anim">
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg,rgba(244,63,94,.1),rgba(139,92,246,.08),transparent)', border: '1px solid rgba(244,63,94,.18)', borderRadius: 24, padding: '32px 36px', marginBottom: 28, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: 36, top: '50%', transform: 'translateY(-50%)', opacity: .04, fontSize: 100, userSelect: 'none', pointerEvents: 'none', fontWeight: 900, fontFamily: 'Outfit,sans-serif', letterSpacing: '-4px' }}>ADMIN</div>
        <div style={{ fontSize: 11, color: '#f43f5e', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', marginBottom: 8 }}>Admin · Command Center</div>
        <h1 style={{ fontFamily: 'Outfit,sans-serif', fontSize: 34, fontWeight: 900, color: '#fff', letterSpacing: '-.04em', marginBottom: 6 }}>HR Command Center</h1>
        <p style={{ color: '#505078', fontSize: 14, marginBottom: 20 }}>Org-wide performance intelligence · FY 2025-26 · {users.length} users</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/dashboard/reports"><Btn v="primary" sz="sm" icon="↓">Export Reports</Btn></Link>
          <Link href="/dashboard/cycles"><Btn v="ghost" sz="sm" icon="↻">Manage Cycles</Btn></Link>
        </div>
      </div>

      {openEscalations > 0 && (
        <div style={{ background: 'rgba(244,63,94,.08)', border: '1px solid rgba(244,63,94,.25)', borderRadius: 14, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
          <span style={{ fontSize: 20 }}>⚠</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: '#fff', fontFamily: 'Outfit,sans-serif' }}>{openEscalations} open escalation{openEscalations > 1 ? 's' : ''} require attention</div>
            <div style={{ fontSize: 12, color: '#505078', marginTop: 2 }}>Review and resolve pending escalation chains</div>
          </div>
          <Link href="/dashboard/escalations"><Btn v="danger" sz="sm">Review →</Btn></Link>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
        <div className="d1 anim hover-scale"><StatCard label="Total Employees" value={total} sub={`${users.length} total users`} color="#6366f1" icon="◈" /></div>
        <div className="d2 anim hover-scale"><StatCard label="Goal Submission" value={`${subPct}%`} sub={`${submitted} of ${totalGoals} submitted`} color={subPct >= 80 ? '#10b981' : '#f59e0b'} icon="◎" /></div>
        <div className="d3 anim hover-scale"><StatCard label="Goals Approved" value={`${appPct}%`} sub={`${approved} approved`} color={appPct >= 80 ? '#10b981' : '#f59e0b'} icon="✓" /></div>
        <div className="d4 anim hover-scale"><StatCard label="Q2 Check-ins" value={`${ciPct}%`} sub={`${q2CIs} completed`} color={ciPct >= 80 ? '#10b981' : '#f59e0b'} icon="≋" /></div>
      </div>

      {/* Completion table */}
      <Card className="d2 anim">
        <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 20, color: '#fff', marginBottom: 20 }}>Employee Completion Dashboard</div>
        <table>
          <thead>
            <tr><th>Employee</th><th>Dept</th><th>Goals</th><th>Status</th><th>Q1</th><th>Q2</th><th>Q3</th><th>Q4</th></tr>
          </thead>
          <tbody>
            {emps.map((u: any) => {
              const uGoals = goals.filter((g: any) => g.employee?.id === u.id || g.employeeId === u.id)
              const st = uGoals.some((g: any) => g.status === 'APPROVED') ? 'APPROVED'
                : uGoals.some((g: any) => g.status === 'SUBMITTED') ? 'SUBMITTED' : 'DRAFT'
              const hasCI = (q: string) => checkIns.some((c: any) => {
                const g = uGoals.find((g: any) => g.id === c.goalId)
                return g && c.cyclePhase === q
              })
              return (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar user={u} size={28} />
                      <div>
                        <div style={{ fontWeight: 600, color: '#e8e8ff', fontSize: 13 }}>{u.name}</div>
                        <div style={{ fontSize: 11, color: '#2a2a50' }}>{u.title}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: '#505078', fontSize: 12.5 }}>{u.department?.name}</td>
                  <td style={{ color: '#9898c8' }}>{uGoals.length}</td>
                  <td><Chip color={statusC(st)} size="xs">{st}</Chip></td>
                  {['Q1','Q2','Q3','Q4'].map(q => (
                    <td key={q}><span style={{ fontSize: 16, color: hasCI(q) ? '#10b981' : '#2a2a50' }}>{hasCI(q) ? '✓' : '○'}</span></td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
