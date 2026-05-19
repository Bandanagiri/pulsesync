'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { Avatar, Bar, Btn, Card, Chip, Ring, SectionHead, sc, statusC } from '@/components/ui'

const THRUST_AREAS = [
  'Revenue Growth','Customer Success','Product Quality','Operational Efficiency',
  'People & Culture','Digital Transformation','Safety & Compliance','Innovation & R&D',
]
const UOM_LIST = [
  { v:'NUMERIC_MIN', label:'Numeric Min ↑', hint:'Higher is better — e.g. Revenue, NPS, Units Sold' },
  { v:'NUMERIC_MAX', label:'Numeric Max ↓', hint:'Lower is better — e.g. TAT, Cost, Bug Count' },
  { v:'TIMELINE',    label:'Timeline 📅',   hint:'Date-based completion — Project delivery' },
  { v:'ZERO',        label:'Zero-based ○',  hint:'Zero = 100% success — Safety incidents' },
]

function AIModal({ goal, onClose }: { goal: any; onClose: () => void }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [sumLoading, setSumLoading] = useState(false)
  const [summary, setSummary] = useState('')

  const analyze = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'smart', goalId: goal.id, title: goal.title, description: goal.description, uom: goal.uom, target: goal.target, thrustArea: goal.thrustArea }),
      })
      const data = await res.json()
      setResult(data)
    } catch { toast.error('AI analysis failed') }
    setLoading(false)
  }

  const genSummary = async () => {
    setSumLoading(true)
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'summary', employeeName: 'Employee', quarter: '2', goals: [{ title: goal.title, target: goal.target, actual: 0, score: '0', status: 'ON_TRACK' }], avgMood: 4 }),
      })
      const data = await res.json()
      setSummary(data.summary)
    } catch { toast.error('Summary generation failed') }
    setSumLoading(false)
  }

  useState(() => { analyze() })

  const lbs: any = { specific: 'Specific', measurable: 'Measurable', achievable: 'Achievable', relevant: 'Relevant', timeBound: 'Time-bound' }
  const scC = (s: number) => s >= 80 ? '#10b981' : s >= 50 ? '#f59e0b' : '#f43f5e'

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,4,15,.88)', zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(6px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="anim-scale" style={{ background: '#0c0c1e', border: '1px solid rgba(99,102,241,.35)', borderRadius: 24, width: 560, maxHeight: '88vh', overflowY: 'auto', boxShadow: '0 40px 120px rgba(0,0,0,.8),0 0 80px rgba(99,102,241,.2)' }}>
        <div style={{ padding: '22px 28px 18px', borderBottom: '1px solid rgba(255,255,255,.055)', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(99,102,241,.2)', border: '1px solid rgba(99,102,241,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>✦</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 18, color: '#fff' }}>AI Goal Analyzer</div>
            <div style={{ fontSize: 12, color: '#505078', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{goal.title}</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#505078', fontSize: 22, cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: 28 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <div className="glow-anim" style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(99,102,241,.18)', border: '1px solid rgba(99,102,241,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 20px' }}>✦</div>
              <div style={{ color: '#9898c8', fontSize: 14 }}>Analyzing with Claude AI…</div>
            </div>
          ) : result && (
            <>
              <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 24, background: '#181834', borderRadius: 16, padding: 20 }}>
                <Ring pct={result.smartScore} size={100} stroke={9} color={scC(result.smartScore)}>
                  <span style={{ fontFamily: 'Outfit,sans-serif', fontSize: 24, fontWeight: 800, color: scC(result.smartScore) }}>{result.smartScore}</span>
                  <span style={{ fontSize: 10, color: '#505078' }}>SMART</span>
                </Ring>
                <div>
                  <div style={{ fontFamily: 'Outfit,sans-serif', fontSize: 26, fontWeight: 800, color: scC(result.smartScore) }}>{result.smartScore >= 85 ? 'Excellent' : result.smartScore >= 70 ? 'Good' : 'Needs Work'}</div>
                  <div style={{ fontSize: 13, color: '#9898c8', marginTop: 4 }}>SMART Goal Score</div>
                  <div style={{ fontSize: 11, color: '#505078', marginTop: 8, display: 'flex', gap: 6, alignItems: 'center' }}><span style={{ color: '#6366f1' }}>✦</span> claude-sonnet-4-20250514</div>
                </div>
              </div>
              <div style={{ marginBottom: 22 }}>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#505078', marginBottom: 14 }}>Criteria Breakdown</div>
                {Object.entries(result.breakdown || {}).map(([k, v]: any) => (
                  <div key={k} style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 13, color: '#9898c8' }}>{lbs[k] || k}</span>
                      <span style={{ fontWeight: 700, color: scC(v), fontFamily: 'Outfit,sans-serif' }}>{v}%</span>
                    </div>
                    <Bar val={v} color={scC(v)} h={5} />
                  </div>
                ))}
              </div>
              {result.strengths?.length > 0 && (
                <div style={{ marginBottom: 18 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#505078', marginBottom: 12 }}>Strengths</div>
                  {result.strengths.map((s: string, i: number) => (
                    <div key={i} style={{ display: 'flex', gap: 10, background: 'rgba(16,185,129,.08)', border: '1px solid rgba(16,185,129,.2)', borderRadius: 10, padding: '9px 14px', marginBottom: 8 }}>
                      <span style={{ color: '#10b981', flexShrink: 0 }}>✓</span>
                      <span style={{ fontSize: 13, color: '#9898c8', lineHeight: 1.6 }}>{s}</span>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#505078', marginBottom: 12 }}>AI Suggestions</div>
                {(result.suggestions || []).map((s: string, i: number) => (
                  <div key={i} style={{ display: 'flex', gap: 10, background: '#181834', borderRadius: 10, padding: '10px 14px', marginBottom: 8 }}>
                    <span style={{ color: '#6366f1', fontWeight: 800, flexShrink: 0, fontFamily: 'Outfit,sans-serif' }}>{i + 1}</span>
                    <span style={{ fontSize: 13, color: '#9898c8', lineHeight: 1.65 }}>{s}</span>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: '1px solid rgba(255,255,255,.055)', paddingTop: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#505078' }}>AI Manager Summary</div>
                  <Btn v="ghost" sz="sm" onClick={genSummary} icon="✦">{sumLoading ? 'Generating…' : 'Generate'}</Btn>
                </div>
                {summary && (
                  <div style={{ background: '#181834', border: '1px solid rgba(99,102,241,.2)', borderRadius: 12, padding: 16 }}>
                    <div style={{ fontSize: 13, color: '#9898c8', lineHeight: 1.8, whiteSpace: 'pre-line', marginBottom: 12 }}>{summary}</div>
                    <Btn v="ghost" sz="sm" onClick={() => { navigator.clipboard.writeText(summary); toast.success('Copied!') }} icon="⎘">Copy</Btn>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export function GoalsClient({ user, initialGoals, cycle }: { user: any; initialGoals: any[]; cycle: any }) {
  const [goals, setGoals] = useState(initialGoals)
  const [showForm, setShowForm] = useState(false)
  const [aiGoal, setAiGoal] = useState<any>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ thrustArea: THRUST_AREAS[0], title: '', description: '', uom: 'NUMERIC_MIN', target: '', weightage: 10 })

  const drafts = goals.filter(g => g.status === 'DRAFT')
  const totalWt = drafts.reduce((a, g) => a + g.weightage, 0)
  const wtColor = totalWt === 100 ? '#10b981' : totalWt > 100 ? '#f43f5e' : '#f59e0b'

  const addGoal = async () => {
    if (!form.title.trim()) { toast.error('Goal title is required'); return }
    if (!form.target) { toast.error('Target is required'); return }
    if (form.weightage < 10) { toast.error('Minimum weightage is 10%'); return }
    if (goals.length >= 8) { toast.error('Maximum 8 goals per cycle'); return }
    if (!cycle) { toast.error('No active goal cycle found'); return }
    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, target: parseFloat(form.target), cycleId: cycle.id }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error || 'Failed to add goal'); return }
      setGoals(prev => [...prev, data])
      setForm({ thrustArea: THRUST_AREAS[0], title: '', description: '', uom: 'NUMERIC_MIN', target: '', weightage: 10 })
      setShowForm(false)
      toast.success('Goal added!')
    } catch { toast.error('Network error') }
  }

  const removeGoal = async (id: string) => {
    try {
      const res = await fetch(`/api/goals/${id}`, { method: 'DELETE' })
      if (!res.ok) { const d = await res.json(); toast.error(d.error); return }
      setGoals(prev => prev.filter(g => g.id !== id))
      toast.success('Goal removed')
    } catch { toast.error('Failed to remove goal') }
  }

  const submitAll = async () => {
    if (Math.round(totalWt) !== 100) { toast.error(`Total must equal exactly 100%. Current: ${totalWt}%`); return }
    if (!cycle) { toast.error('No active goal cycle'); return }
    setSubmitting(true)
    try {
      const res = await fetch('/api/goals/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cycleId: cycle.id }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      setGoals(prev => prev.map(g => g.status === 'DRAFT' ? { ...g, status: 'SUBMITTED' } : g))
      toast.success(`${data.submitted} goals submitted for approval! 🎉`)
    } catch { toast.error('Submission failed') }
    setSubmitting(false)
  }

  const uomInfo = UOM_LIST.find(u => u.v === form.uom)

  return (
    <div className="anim">
      <SectionHead
        title="My Goal Sheet"
        sub={`${goals.length}/8 goals · Cycle: ${cycle?.name || 'No active cycle'}`}
        right={
          <div style={{ display: 'flex', gap: 10 }}>
            {goals.length < 8 && <Btn v="secondary" sz="sm" onClick={() => setShowForm(v => !v)} icon={showForm ? '×' : '+'}>{showForm ? 'Cancel' : 'Add Goal'}</Btn>}
            {drafts.length > 0 && <Btn v="primary" sz="sm" onClick={submitAll} icon="→" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit for Approval'}</Btn>}
          </div>
        }
      />

      {/* Weightage tracker */}
      <Card style={{ marginBottom: 20, padding: '16px 22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: '#505078', fontWeight: 600 }}>Draft Weightage Total</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: wtColor, fontFamily: 'Outfit,sans-serif' }}>{totalWt}% / 100%</span>
            </div>
            <Bar val={totalWt} color={wtColor} h={8} />
          </div>
          <div style={{ textAlign: 'center', minWidth: 64 }}>
            <div style={{ fontFamily: 'Outfit,sans-serif', fontSize: 22, fontWeight: 800, color: wtColor }}>{totalWt === 100 ? '✓' : `${100 - totalWt}%`}</div>
            <div style={{ fontSize: 10, color: '#505078' }}>{totalWt === 100 ? 'Valid' : 'left'}</div>
          </div>
        </div>
        {totalWt > 0 && totalWt !== 100 && (
          <div style={{ fontSize: 12, color: '#f59e0b', marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>⚠ Total weightage must equal exactly 100% before submission</div>
        )}
      </Card>

      {/* Add form */}
      {showForm && (
        <Card className="anim" glow style={{ marginBottom: 20, border: '1px solid rgba(99,102,241,.3)' }}>
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 20, color: '#fff', marginBottom: 20 }}>New Goal</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Thrust Area</label>
              <select value={form.thrustArea} onChange={e => setForm(f => ({ ...f, thrustArea: e.target.value }))}>
                {THRUST_AREAS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Unit of Measure</label>
              <select value={form.uom} onChange={e => setForm(f => ({ ...f, uom: e.target.value }))}>
                {UOM_LIST.map(u => <option key={u.v} value={u.v}>{u.label}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Goal Title *</label>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Increase API throughput by 40%" />
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Description</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe the goal, approach, and success criteria…" rows={3} style={{ resize: 'vertical' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Target *</label>
              <input type="number" value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))} placeholder="e.g. 100" />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#505078', letterSpacing: '.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
                Weightage: <span style={{ color: '#6366f1', fontFamily: 'Outfit,sans-serif' }}>{form.weightage}%</span>
              </label>
              <input type="range" min={10} max={Math.min(100, 100 - totalWt + form.weightage)} step={5} value={form.weightage}
                onChange={e => setForm(f => ({ ...f, weightage: parseInt(e.target.value) }))} style={{ width: '100%' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#2a2a50', marginTop: 4 }}>
                <span>10%</span><span>{Math.min(100, 100 - totalWt + form.weightage)}% max</span>
              </div>
            </div>
          </div>
          {uomInfo && (
            <div style={{ background: '#181834', borderRadius: 10, padding: '9px 14px', fontSize: 12.5, color: '#9898c8', marginBottom: 16 }}>
              <span style={{ fontWeight: 700 }}>{uomInfo.label}:</span> {uomInfo.hint}
            </div>
          )}
          <div style={{ display: 'flex', gap: 10 }}>
            <Btn v="primary" onClick={addGoal} icon="+">Add Goal</Btn>
            <Btn v="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
          </div>
        </Card>
      )}

      {goals.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px' }}>
          <div style={{ fontSize: 44, opacity: .2, filter: 'grayscale(1)', marginBottom: 14 }}>◎</div>
          <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 20, color: '#9898c8', marginBottom: 6 }}>No goals yet</div>
          <div style={{ fontSize: 13, color: '#505078', marginBottom: 20 }}>Add up to 8 goals. Total weightage must equal 100% before you can submit.</div>
          <Btn v="primary" onClick={() => setShowForm(true)} icon="+">Add First Goal</Btn>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {goals.map((g, i) => (
            <Card key={g.id} className={`d${Math.min(i + 1, 6)} anim hover-scale`} style={{ padding: '18px 22px' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 15, color: '#e8e8ff' }}>{g.title}</span>
                    <Chip color={statusC(g.status)} size="xs">{g.status}</Chip>
                    {g.aiInsights?.[0] && <Chip color={sc(g.aiInsights[0].score || 0)} size="xs">SMART {Math.round(g.aiInsights[0].score || 0)}</Chip>}
                  </div>
                  <div style={{ fontSize: 12, color: '#505078', marginBottom: g.description ? 8 : 0 }}>
                    {g.thrustArea} · {UOM_LIST.find(u => u.v === g.uom)?.label} · Target: <span style={{ color: '#9898c8', fontFamily: 'Fira Code,monospace' }}>{g.target}</span>
                  </div>
                  {g.description && <div style={{ fontSize: 13, color: '#9898c8', lineHeight: 1.6, fontWeight: 300 }}>{g.description}</div>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontFamily: 'Outfit,sans-serif', fontSize: 26, fontWeight: 800, color: '#6366f1', lineHeight: 1 }}>{g.weightage}%</div>
                    <div style={{ fontSize: 10, color: '#2a2a50' }}>weight</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Btn v="glass" sz="sm" onClick={() => setAiGoal(g)} icon="✦">AI</Btn>
                    {g.status === 'DRAFT' && <Btn v="danger" sz="sm" onClick={() => removeGoal(g.id)}>✕</Btn>}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {aiGoal && <AIModal goal={aiGoal} onClose={() => setAiGoal(null)} />}
    </div>
  )
}
