'use client'
import { Bar, Card, Chip, SectionHead, sc } from '@/components/ui'
import { calcProgressScore } from '@/lib/scoring'

const THRUST_AREAS = ['Revenue Growth','Customer Success','Product Quality','Operational Efficiency','People & Culture','Digital Transformation','Safety & Compliance','Innovation & R&D']
const QUARTERS = ['Q1','Q2','Q3','Q4']
const DEPT_COLORS: any = { Engineering:'#6366f1', Sales:'#14b8a6', Operations:'#d946ef', HR:'#f59e0b' }

export function AnalyticsClient({ goals, checkIns, users, depts, userRole }: any) {
  const deptNames = [...new Set(goals.map((g: any) => g.employee?.department?.name).filter(Boolean))] as string[]

  const deptQScore = (dept: string, q: string) => {
    const dGoals = goals.filter((g: any) => g.employee?.department?.name === dept && g.status === 'APPROVED')
    const qCIs = checkIns.filter((c: any) => dGoals.some((g: any) => g.id === c.goalId) && c.cyclePhase === q)
    if (!qCIs.length) return null
    return Math.round(qCIs.reduce((a: number, c: any) => {
      const g = dGoals.find((g: any) => g.id === c.goalId)
      return a + (g ? calcProgressScore(g.uom, g.target, c.actualAchievement ?? 0) : 0)
    }, 0) / qCIs.length)
  }

  const thrustCounts = THRUST_AREAS.map(t => ({ t, n: goals.filter((g: any) => g.thrustArea === t).length }))
  const maxT = Math.max(...thrustCounts.map(x => x.n), 1)

  const managers = users.filter((u: any) => u.role === 'MANAGER')

  const mgrEffectiveness = managers.map((m: any) => {
    const team = users.filter((u: any) => u.managerId === m.id)
    const tGoals = goals.filter((g: any) => team.some((u: any) => u.id === g.employeeId) && g.status === 'APPROVED')
    const q2CIs = checkIns.filter((c: any) => tGoals.some((g: any) => g.id === c.goalId) && c.cyclePhase === 'Q2')
    const done = team.filter((u: any) => q2CIs.some((c: any) => tGoals.filter((g: any) => g.employeeId === u.id).some((g: any) => g.id === c.goalId))).length
    return { name: m.name, hue: m.hue || '#6366f1', rate: team.length ? Math.round((done / team.length) * 100) : 0, team: team.length }
  })

  const statusDist = ['DRAFT','SUBMITTED','APPROVED','REJECTED'].map(s => ({ s, n: goals.filter((g: any) => g.status === s).length }))
  const maxS = Math.max(...statusDist.map(x => x.n), 1)
  const statusColors: any = { DRAFT:'#505078', SUBMITTED:'#f59e0b', APPROVED:'#10b981', REJECTED:'#f43f5e' }

  return (
    <div className="anim">
      <SectionHead title="Analytics" sub="QoQ trends · Department heatmap · Goal distribution · Manager effectiveness" />

      {/* Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* QoQ Chart */}
        <Card>
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 19, color: '#fff', marginBottom: 18 }}>QoQ Achievement by Department</div>
          <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
            {deptNames.slice(0, 4).map(d => (
              <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#505078' }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: DEPT_COLORS[d] || '#6366f1', display: 'inline-block' }} />
                {d}
              </div>
            ))}
          </div>
          {QUARTERS.map(q => (
            <div key={q} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: '#505078', fontWeight: 600, marginBottom: 8 }}>{q}</div>
              {deptNames.slice(0, 4).map(d => {
                const v = deptQScore(d, q)
                return (
                  <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 7 }}>
                    <span style={{ fontSize: 11, color: '#2a2a50', width: 90, flexShrink: 0 }}>{d}</span>
                    <div style={{ flex: 1 }}><Bar val={v ?? 0} color={DEPT_COLORS[d] || '#6366f1'} h={7} /></div>
                    <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 12, fontWeight: 700, color: v != null ? (DEPT_COLORS[d] || '#6366f1') : '#2a2a50', width: 38, textAlign: 'right' }}>{v != null ? `${v}%` : '—'}</span>
                  </div>
                )
              })}
            </div>
          ))}
        </Card>

        {/* Heatmap */}
        <Card>
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 19, color: '#fff', marginBottom: 18 }}>Dept × Quarter Heatmap</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ minWidth: 320 }}>
              <thead>
                <tr>
                  <th style={{ color: '#2a2a50', textAlign: 'left', fontSize: 11 }}>Dept</th>
                  {QUARTERS.map(q => <th key={q} style={{ color: '#2a2a50', textAlign: 'center', fontSize: 11 }}>{q}</th>)}
                </tr>
              </thead>
              <tbody>
                {deptNames.slice(0, 4).map(d => (
                  <tr key={d}>
                    <td style={{ color: '#9898c8', fontWeight: 600, paddingRight: 16, fontSize: 13 }}>{d}</td>
                    {QUARTERS.map(q => {
                      const v = deptQScore(d, q)
                      const col = v != null ? sc(v) : '#2a2a50'
                      return (
                        <td key={q} style={{ textAlign: 'center', padding: '6px 4px' }}>
                          <div style={{ margin: '0 auto', width: 58, height: 36, borderRadius: 10, background: v != null ? `${col}18` : '#181834', border: `1px solid ${v != null ? col + '35' : 'rgba(255,255,255,.055)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit,sans-serif', fontSize: 12, fontWeight: 700, color: v != null ? col : '#2a2a50' }}>
                            {v != null ? `${v}%` : '—'}
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* UoM distribution */}
          <div style={{ marginTop: 24, borderTop: '1px solid rgba(255,255,255,.055)', paddingTop: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#9898c8', marginBottom: 14 }}>Goals by UoM Type</div>
            {['NUMERIC_MIN','NUMERIC_MAX','TIMELINE','ZERO'].map(uom => {
              const n = goals.filter((g: any) => g.uom === uom).length
              const labels: any = { NUMERIC_MIN:'Numeric Min ↑', NUMERIC_MAX:'Numeric Max ↓', TIMELINE:'Timeline 📅', ZERO:'Zero-based ○' }
              return (
                <div key={uom} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 12, color: '#9898c8' }}>{labels[uom]}</span>
                    <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 12, fontWeight: 700, color: '#6366f1' }}>{n}</span>
                  </div>
                  <Bar val={n} max={Math.max(goals.length, 1)} color="#6366f1" h={5} />
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      {/* Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Thrust distribution */}
        <Card>
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 19, color: '#fff', marginBottom: 18 }}>Goal Distribution by Thrust Area</div>
          {thrustCounts.filter(x => x.n > 0).sort((a, b) => b.n - a.n).map((x, i) => (
            <div key={x.t} style={{ marginBottom: 11 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <span style={{ fontSize: 12.5, color: '#9898c8' }}>{x.t}</span>
                <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 12, fontWeight: 700, color: '#6366f1' }}>{x.n}</span>
              </div>
              <Bar val={x.n} max={maxT} color="#6366f1" h={6} />
            </div>
          ))}

          <div style={{ marginTop: 24, borderTop: '1px solid rgba(255,255,255,.055)', paddingTop: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#9898c8', marginBottom: 14 }}>Goal Status Distribution</div>
            {statusDist.filter(x => x.n > 0).map(x => (
              <div key={x.s} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12.5, color: '#9898c8' }}>{x.s}</span>
                  <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 12, fontWeight: 700, color: statusColors[x.s] }}>{x.n}</span>
                </div>
                <Bar val={x.n} max={maxS} color={statusColors[x.s]} h={5} />
              </div>
            ))}
          </div>
        </Card>

        {/* Manager effectiveness */}
        <Card>
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 19, color: '#fff', marginBottom: 18 }}>Manager Effectiveness</div>
          {mgrEffectiveness.length === 0 && <div style={{ color: '#505078', fontSize: 13 }}>No manager data available</div>}
          {mgrEffectiveness.map((m: any) => (
            <div key={m.name} style={{ marginBottom: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${m.hue}30`, border: `1.5px solid ${m.hue}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: m.hue }}>
                    {m.name[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#e8e8ff', fontFamily: 'Outfit,sans-serif' }}>{m.name}</div>
                    <div style={{ fontSize: 11, color: '#2a2a50' }}>{m.team} direct reports</div>
                  </div>
                </div>
                <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 16, fontWeight: 800, color: sc(m.rate) }}>{m.rate}%</span>
              </div>
              <Bar val={m.rate} color={sc(m.rate)} h={6} />
              <div style={{ fontSize: 11, color: '#2a2a50', marginTop: 4 }}>Q2 check-in completion rate</div>
            </div>
          ))}

          {/* Summary stats */}
          <div style={{ marginTop: 20, borderTop: '1px solid rgba(255,255,255,.055)', paddingTop: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#9898c8', marginBottom: 14 }}>Org Summary</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { l: 'Total Goals', v: goals.length, c: '#6366f1' },
                { l: 'Approved', v: goals.filter((g: any) => g.status === 'APPROVED').length, c: '#10b981' },
                { l: 'Total Check-ins', v: checkIns.length, c: '#14b8a6' },
                { l: 'Q2 Submitted', v: checkIns.filter((c: any) => c.cyclePhase === 'Q2').length, c: '#f59e0b' },
              ].map(s => (
                <div key={s.l} style={{ background: '#181834', borderRadius: 12, padding: '14px 16px' }}>
                  <div style={{ fontSize: 10, color: '#505078', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 6 }}>{s.l}</div>
                  <div style={{ fontFamily: 'Outfit,sans-serif', fontSize: 26, fontWeight: 800, color: s.c }}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
