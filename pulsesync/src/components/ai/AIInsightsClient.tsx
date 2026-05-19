'use client'
import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Bar, Btn, Card, Chip, Ring, SectionHead, sc } from '@/components/ui'
import { calcProgressScore } from '@/lib/scoring'

export function AIInsightsClient({ user, goals, checkIns }: any) {
  const [sel, setSel] = useState<any>(goals[0] || null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const q2CIs = checkIns.filter((c: any) => goals.some((g: any) => g.id === c.goalId) && c.cyclePhase === 'Q2')
  const avgQ2 = q2CIs.length
    ? q2CIs.reduce((a: number, c: any) => {
        const g = goals.find((g: any) => g.id === c.goalId)
        return a + (g ? calcProgressScore(g.uom, g.target, c.actualAchievement ?? 0) : 0)
      }, 0) / q2CIs.length
    : 0
  const health = Math.min(100, avgQ2 * 1.08)

  const analyze = async (g: any) => {
    setSel(g); setLoading(true); setResult(null)
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'smart', goalId: g.id, title: g.title, description: g.description, uom: g.uom, target: g.target, thrustArea: g.thrustArea }),
      })
      const data = await res.json()
      setResult(data)
    } catch { toast.error('AI analysis failed') }
    setLoading(false)
  }

  useEffect(() => { if (goals.length > 0) analyze(goals[0]) }, [])

  const lbs: any = { specific: 'Specific', measurable: 'Measurable', achievable: 'Achievable', relevant: 'Relevant', timeBound: 'Time-bound' }

  return (
    <div className="anim">
      <SectionHead title="AI Insights" sub="Powered by Claude · Anthropic · claude-sonnet-4-20250514" />
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 16 }}>
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Card style={{ padding: 16 }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: '#505078', marginBottom: 12 }}>Select Goal</div>
            {goals.length === 0 && <div style={{ fontSize: 13, color: '#505078' }}>No approved goals</div>}
            {goals.map((g: any) => (
              <button key={g.id} onClick={() => analyze(g)} style={{
                width: '100%', textAlign: 'left', padding: '11px 12px', borderRadius: 11, marginBottom: 6,
                background: sel?.id === g.id ? 'rgba(99,102,241,.16)' : '#181834',
                border: `1px solid ${sel?.id === g.id ? 'rgba(99,102,241,.4)' : 'rgba(255,255,255,.055)'}`,
                color: sel?.id === g.id ? '#e8e8ff' : '#9898c8', fontSize: 13,
                fontWeight: sel?.id === g.id ? 600 : 400, cursor: 'pointer', transition: 'all .15s',
                fontFamily: 'Outfit,sans-serif',
              }}>
                <div style={{ fontWeight: 600, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.title}</div>
                <div style={{ fontSize: 11, color: '#2a2a50' }}>{g.thrustArea}</div>
              </button>
            ))}
          </Card>

          <Card style={{ padding: 22, display: 'flex', flexDirection: 'column', alignItems: 'center' }} glow>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: '#505078', marginBottom: 14 }}>Q4 Achievement Confidence</div>
            <Ring pct={health} size={96} stroke={8} color={sc(health)}>
              <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 22, fontWeight: 800, color: sc(health) }}>{Math.round(health)}%</span>
              <span style={{ fontSize: 9, color: '#505078' }}>est.</span>
            </Ring>
            <div style={{ marginTop: 12, fontSize: 12, color: '#9898c8', textAlign: 'center' }}>
              Based on Q1–Q2 trajectory
            </div>
          </Card>
        </div>

        {/* Analysis */}
        <Card glow>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 320, gap: 16 }}>
              <div className="glow-anim" style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(99,102,241,.18)', border: '1px solid rgba(99,102,241,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>✦</div>
              <div style={{ color: '#9898c8', fontSize: 14 }}>Analyzing with Claude AI…</div>
              <div style={{ fontSize: 11, color: '#505078' }}>claude-sonnet-4-20250514</div>
            </div>
          ) : result && sel ? (
            <>
              <div style={{ display: 'flex', gap: 18, alignItems: 'center', marginBottom: 24, background: '#181834', borderRadius: 16, padding: 22 }}>
                <Ring pct={result.smartScore} size={108} stroke={9} color={sc(result.smartScore)}>
                  <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 28, fontWeight: 800, color: sc(result.smartScore) }}>{result.smartScore}</span>
                  <span style={{ fontSize: 10, color: '#505078' }}>SMART</span>
                </Ring>
                <div>
                  <div style={{ fontFamily: 'Outfit,sans-serif', fontSize: 30, fontWeight: 800, color: sc(result.smartScore) }}>
                    {result.smartScore >= 85 ? 'Excellent' : result.smartScore >= 70 ? 'Good' : 'Needs Work'}
                  </div>
                  <div style={{ fontSize: 13, color: '#9898c8', marginTop: 4, maxWidth: 300, lineHeight: 1.4 }}>{sel.title}</div>
                  <div style={{ fontSize: 11, color: '#505078', marginTop: 8, display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span style={{ color: '#6366f1' }}>✦</span> claude-sonnet-4-20250514
                  </div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
                {Object.entries(result.breakdown || {}).map(([k, v]: any) => (
                  <div key={k} style={{ background: '#181834', borderRadius: 14, padding: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, color: '#9898c8' }}>{lbs[k] || k}</span>
                      <span style={{ fontWeight: 700, color: sc(v), fontFamily: 'Outfit,sans-serif' }}>{v}%</span>
                    </div>
                    <Bar val={v} color={sc(v)} h={5} />
                  </div>
                ))}
              </div>
              {result.strengths?.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#505078', marginBottom: 12 }}>Strengths</div>
                  {result.strengths.map((s: string, i: number) => (
                    <div key={i} style={{ display: 'flex', gap: 10, background: 'rgba(16,185,129,.08)', border: '1px solid rgba(16,185,129,.2)', borderRadius: 10, padding: '10px 14px', marginBottom: 8 }}>
                      <span style={{ color: '#10b981', flexShrink: 0 }}>✓</span>
                      <span style={{ fontSize: 13, color: '#9898c8', lineHeight: 1.65 }}>{s}</span>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#505078', marginBottom: 12 }}>Improvement Suggestions</div>
              {(result.suggestions || []).map((s: string, i: number) => (
                <div key={i} className={`d${i + 1} anim`} style={{ display: 'flex', gap: 12, background: '#181834', borderRadius: 12, padding: '12px 16px', marginBottom: 10 }}>
                  <span style={{ color: '#6366f1', fontWeight: 800, flexShrink: 0, fontFamily: 'Outfit,sans-serif' }}>{i + 1}</span>
                  <span style={{ fontSize: 13, color: '#9898c8', lineHeight: 1.7 }}>{s}</span>
                </div>
              ))}
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '64px 24px', color: '#505078' }}>
              <div style={{ fontSize: 44, opacity: .2, marginBottom: 14 }}>✦</div>
              <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 19, color: '#9898c8' }}>Select a goal to analyze</div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
