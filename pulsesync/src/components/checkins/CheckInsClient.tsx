'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { Bar, Btn, Card, Chip, SectionHead, sc } from '@/components/ui'
import { calcProgressScore } from '@/lib/scoring'

const UOM_LABELS: any = { NUMERIC_MIN: 'Numeric Min ↑', NUMERIC_MAX: 'Numeric Max ↓', TIMELINE: 'Timeline', ZERO: 'Zero-based' }
const MOODS = ['', '😔', '😐', '🙂', '😊', '🤩']
const PHASES = ['Q1', 'Q2', 'Q3', 'Q4']

export function CheckInsClient({ user, goals, initialCheckIns, activeCycle }: any) {
  const [checkIns, setCheckIns] = useState(initialCheckIns)
  const [edits, setEdits] = useState<Record<string, any>>({})
  const [moods, setMoods] = useState<Record<string, number>>({})
  const [saving, setSaving] = useState(false)
  const [summary, setSummary] = useState('')
  const [sumLoading, setSumLoading] = useState(false)
  const activePhase = activeCycle?.phase || 'Q2'

  const getCI = (goalId: string, phase: string) => checkIns.find((c: any) => c.goalId === goalId && c.cyclePhase === phase)
  const se = (goalId: string, field: string, val: any) => setEdits(p => ({ ...p, [goalId]: { ...(p[goalId] || {}), [field]: val } }))

  const save = async () => {
    setSaving(true)
    try {
      const promises = goals.map(async (g: any) => {
        const e = edits[g.id]
        if (!e) return
        const actual = parseFloat(e.actual ?? getCI(g.id, activePhase)?.actualAchievement ?? 0)
        const status = e.status || getCI(g.id, activePhase)?.status || 'ON_TRACK'
        const mood = moods[g.id] || getCI(g.id, activePhase)?.moodRating || 3
        const res = await fetch('/api/checkins', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ goalId: g.id, cyclePhase: activePhase, actualAchievement: actual, status, moodRating: mood }),
        })
        if (!res.ok) throw new Error('Save failed')
        return res.json()
      })
      const results = await Promise.all(promises)
      const newCIs = [...checkIns]
      results.filter(Boolean).forEach((r: any) => {
        const idx = newCIs.findIndex((c: any) => c.goalId === r.goalId && c.cyclePhase === r.cyclePhase)
        if (idx >= 0) newCIs[idx] = r
        else newCIs.push(r)
      })
      setCheckIns(newCIs)
      setEdits({})
      toast.success('Check-in saved successfully! ✓')
    } catch { toast.error('Failed to save check-in') }
    setSaving(false)
  }

  const genSummary = async () => {
    setSumLoading(true)
    try {
      const goalsData = goals.map((g: any) => {
        const ci = getCI(g.id, activePhase)
        const score = ci ? calcProgressScore(g.uom, g.target, ci.actualAchievement ?? 0) : 0
        return { title: g.title, target: g.target, actual: ci?.actualAchievement ?? 0, score: score.toFixed(1), status: ci?.status || 'NOT_STARTED' }
      })
      const avgMood = Object.values(moods).length ? Object.values(moods as any).reduce((a: any, b: any) => a + b, 0) / Object.values(moods).length : 3
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'summary', employeeName: user.name, quarter: activePhase.replace('Q', ''), goals: goalsData, avgMood: Math.round(avgMood as any) }),
      })
      const data = await res.json()
      setSummary(data.summary)
    } catch { toast.error('Summary generation failed') }
    setSumLoading(false)
  }

  return (
    <div className="anim">
      <SectionHead
        title="Quarterly Check-in"
        sub={`${activePhase} · ${activeCycle ? `${new Date(activeCycle.windowOpen).toLocaleDateString()} – ${new Date(activeCycle.windowClose).toLocaleDateString()}` : 'No active window'}`}
        right={
          <div style={{ display: 'flex', gap: 10 }}>
            <Btn v="ghost" sz="sm" onClick={genSummary} disabled={sumLoading} icon="✦">{sumLoading ? 'Generating…' : 'AI Summary'}</Btn>
            <Btn v="primary" sz="sm" onClick={save} disabled={saving || Object.keys(edits).length === 0}>{saving ? 'Saving…' : 'Save Check-in ✓'}</Btn>
          </div>
        }
      />

      {/* Phase tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 22 }}>
        {PHASES.map(q => {
          const done = checkIns.some((c: any) => goals.some((g: any) => g.id === c.goalId) && c.cyclePhase === q)
          const active = q === activePhase
          return (
            <div key={q} style={{ padding: '7px 18px', borderRadius: 10, fontSize: 12.5, fontWeight: 600, background: active ? 'rgba(99,102,241,.22)' : done ? 'rgba(16,185,129,.1)' : '#181834', color: active ? '#a5b4fc' : done ? '#10b981' : '#505078', border: `1px solid ${active ? 'rgba(99,102,241,.4)' : done ? 'rgba(16,185,129,.3)' : 'rgba(255,255,255,.055)'}`, display: 'flex', alignItems: 'center', gap: 6 }}>
              {q}{done && !active && ' ✓'}{active && <Chip color="#14b8a6" size="xs" dot>Active</Chip>}
            </div>
          )
        })}
      </div>

      {goals.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 0', color: '#505078' }}>
          <div style={{ fontSize: 44, opacity: .2, marginBottom: 14 }}>✓</div>
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 19, color: '#9898c8' }}>No approved goals</div>
          <div style={{ fontSize: 13, marginTop: 5 }}>Goals must be approved before submitting a check-in</div>
        </div>
      ) : (
        <>
          <Card style={{ marginBottom: 20, padding: 0, overflow: 'auto' }}>
            <table>
              <thead>
                <tr><th>Goal</th><th>UoM</th><th>Target</th><th>Actual Achievement</th><th>Status</th><th>Score</th><th>Mood</th></tr>
              </thead>
              <tbody>
                {goals.map((g: any) => {
                  const ci = getCI(g.id, activePhase)
                  const e = edits[g.id] || {}
                  const actual = e.actual !== undefined ? e.actual : (ci?.actualAchievement ?? '')
                  const status = e.status || ci?.status || 'NOT_STARTED'
                  const score = actual !== '' ? calcProgressScore(g.uom, g.target, parseFloat(actual)) : null
                  const mood = moods[g.id] || ci?.moodRating || 3
                  return (
                    <tr key={g.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#e8e8ff', fontSize: 13.5 }}>{g.title}</div>
                        <div style={{ fontSize: 11, color: '#2a2a50', marginTop: 2 }}>{g.thrustArea}</div>
                      </td>
                      <td><Chip color="#6366f1" size="xs">{UOM_LABELS[g.uom]}</Chip></td>
                      <td style={{ fontFamily: 'Fira Code,monospace', fontSize: 13, color: '#9898c8' }}>{g.target}</td>
                      <td>
                        <input type="number" value={actual} onChange={e2 => se(g.id, 'actual', e2.target.value)}
                          placeholder="Enter actual" style={{ width: 140 }} />
                      </td>
                      <td>
                        <select value={status} onChange={e2 => se(g.id, 'status', e2.target.value)} style={{ width: 150 }}>
                          <option value="NOT_STARTED">Not Started</option>
                          <option value="ON_TRACK">On Track</option>
                          <option value="COMPLETED">Completed</option>
                        </select>
                      </td>
                      <td>
                        {score !== null ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, minWidth: 80 }}>
                            <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 14, fontWeight: 700, color: sc(score) }}>{score.toFixed(1)}%</span>
                            <Bar val={score} color={sc(score)} h={4} />
                          </div>
                        ) : <span style={{ color: '#2a2a50' }}>—</span>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 3 }}>
                          {[1, 2, 3, 4, 5].map(n => (
                            <button key={n} onClick={() => setMoods(m => ({ ...m, [g.id]: n }))}
                              style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', opacity: mood === n ? 1 : .22, filter: mood === n ? 'none' : 'grayscale(1)', transform: mood === n ? 'scale(1.3)' : 'scale(1)', transition: 'all .15s', padding: '0 2px' }}>
                              {MOODS[n]}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>

          {summary && (
            <Card className="anim" glow style={{ border: '1px solid rgba(99,102,241,.28)' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 14 }}>
                <span style={{ fontSize: 18, color: '#6366f1' }}>✦</span>
                <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 17, color: '#fff' }}>AI-Generated Manager Summary</div>
                <Chip color="#6366f1" size="xs">claude-sonnet-4</Chip>
              </div>
              <div style={{ fontSize: 13.5, color: '#9898c8', lineHeight: 1.85, whiteSpace: 'pre-line', marginBottom: 14, fontWeight: 300 }}>{summary}</div>
              <Btn v="ghost" sz="sm" onClick={() => { navigator.clipboard.writeText(summary); toast.success('Copied!') }} icon="⎘">Copy to clipboard</Btn>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
