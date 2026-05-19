'use client'
import { useState } from 'react'
import { Card, Chip, SectionHead } from '@/components/ui'

const ACTION_COLORS: any = {
  GOAL_UNLOCKED: '#d946ef', TARGET_EDITED: '#f59e0b', WINDOW_OVERRIDE: '#f43f5e',
  WEIGHTAGE_EDITED: '#38bdf8', ACHIEVEMENT_SYNC: '#14b8a6', GOAL_FIELD_UPDATED: '#8b5cf6',
  CYCLE_CREATED: '#10b981', GOAL_SUBMITTED: '#6366f1', GOAL_APPROVED: '#10b981',
  GOAL_REJECTED: '#f43f5e',
}

export function AuditClient({ initialLogs }: { initialLogs: any[] }) {
  const [filter, setFilter] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)

  const filtered = filter
    ? initialLogs.filter(l => l.action.toLowerCase().includes(filter.toLowerCase()) || l.user?.name?.toLowerCase().includes(filter.toLowerCase()) || l.entityType?.toLowerCase().includes(filter.toLowerCase()))
    : initialLogs

  return (
    <div className="anim">
      <SectionHead title="Audit Trail" sub="All post-lock changes — who changed what and when" />
      <div style={{ marginBottom: 16 }}>
        <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Filter by action, user, or entity type…" style={{ maxWidth: 400 }} />
      </div>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <table>
          <thead>
            <tr><th>Timestamp</th><th>User</th><th>Entity</th><th>Action</th><th>Before</th><th>After</th><th></th></tr>
          </thead>
          <tbody>
            {filtered.map(l => (
              <>
                <tr key={l.id} onClick={() => setExpanded(expanded === l.id ? null : l.id)} style={{ cursor: 'pointer' }}>
                  <td style={{ fontFamily: 'Fira Code,monospace', fontSize: 11.5, color: '#505078' }}>
                    {new Date(l.timestamp).toLocaleString()}
                  </td>
                  <td style={{ color: '#e8e8ff', fontWeight: 500 }}>{l.user?.name}</td>
                  <td style={{ color: '#9898c8', fontSize: 12.5 }}>{l.entityType} <span style={{ color: '#2a2a50', fontFamily: 'Fira Code,monospace', fontSize: 11 }}>{l.entityId.slice(0, 8)}…</span></td>
                  <td><Chip color={ACTION_COLORS[l.action] || '#6366f1'} size="xs">{l.action}</Chip></td>
                  <td style={{ fontFamily: 'Fira Code,monospace', fontSize: 11.5, color: '#f43f5e', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {l.oldValue ? JSON.stringify(l.oldValue).slice(0, 30) : '—'}
                  </td>
                  <td style={{ fontFamily: 'Fira Code,monospace', fontSize: 11.5, color: '#10b981', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {l.newValue ? JSON.stringify(l.newValue).slice(0, 30) : '—'}
                  </td>
                  <td style={{ color: '#505078', fontSize: 12 }}>{expanded === l.id ? '▲' : '▼'}</td>
                </tr>
                {expanded === l.id && (
                  <tr key={`${l.id}-exp`}>
                    <td colSpan={7} style={{ background: '#111128', padding: '12px 16px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div>
                          <div style={{ fontSize: 11, color: '#505078', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 8 }}>Before</div>
                          <pre style={{ fontFamily: 'Fira Code,monospace', fontSize: 11, color: '#f43f5e', background: '#0c0c1e', borderRadius: 8, padding: 10, overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                            {l.oldValue ? JSON.stringify(l.oldValue, null, 2) : 'null'}
                          </pre>
                        </div>
                        <div>
                          <div style={{ fontSize: 11, color: '#505078', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 8 }}>After</div>
                          <pre style={{ fontFamily: 'Fira Code,monospace', fontSize: 11, color: '#10b981', background: '#0c0c1e', borderRadius: 8, padding: 10, overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                            {l.newValue ? JSON.stringify(l.newValue, null, 2) : 'null'}
                          </pre>
                        </div>
                      </div>
                      {l.reason && <div style={{ fontSize: 12, color: '#9898c8', marginTop: 10 }}>Reason: {l.reason}</div>}
                    </td>
                  </tr>
                )}
              </>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px 0', color: '#505078' }}>No audit logs found</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
