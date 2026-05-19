'use client'
import React from 'react'

/* ─── Avatar ─────────────────────────────────────────────────────────────── */
export function Avatar({ user, size = 36, ring = false }: { user: { avatar?: string | null; name?: string | null; hue?: string | null }; size?: number; ring?: boolean }) {
  const hue = user?.hue || '#6366f1'
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', flexShrink: 0, background: `linear-gradient(135deg,${hue}55,${hue}18)`, border: `1.5px solid ${hue}${ring ? '80' : '40'}`, boxShadow: ring ? `0 0 0 3px ${hue}20` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.33, fontWeight: 700, color: hue, userSelect: 'none' }}>
      {user?.avatar || user?.name?.[0] || '?'}
    </div>
  )
}

/* ─── Chip/Badge ─────────────────────────────────────────────────────────── */
export function Chip({ children, color = '#6366f1', dot = false, size = 'sm' }: { children: React.ReactNode; color?: string; dot?: boolean; size?: 'xs' | 'sm' }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: `${color}14`, color, border: `1px solid ${color}30`, borderRadius: 8, padding: size === 'xs' ? '1px 7px' : '3px 10px', fontSize: size === 'xs' ? 10 : 11, fontWeight: 600, letterSpacing: '.04em', whiteSpace: 'nowrap', userSelect: 'none', fontFamily: 'Outfit,sans-serif' }}>
      {dot && <span style={{ width: 5, height: 5, borderRadius: '50%', background: color, flexShrink: 0 }} />}
      {children}
    </span>
  )
}

/* ─── Button ─────────────────────────────────────────────────────────────── */
export function Btn({ children, onClick, v = 'primary', sz = 'md', disabled = false, full = false, icon, type = 'button', style: sx = {} }: {
  children: React.ReactNode; onClick?: () => void; v?: string; sz?: string;
  disabled?: boolean; full?: boolean; icon?: React.ReactNode; type?: 'button' | 'submit'; style?: React.CSSProperties
}) {
  const base: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 600, borderRadius: 12, fontFamily: 'Outfit,sans-serif', border: 'none', cursor: disabled ? 'not-allowed' : 'pointer', padding: sz === 'xs' ? '5px 12px' : sz === 'sm' ? '8px 16px' : sz === 'lg' ? '13px 30px' : '10px 22px', fontSize: sz === 'xs' ? 11 : sz === 'sm' ? 12.5 : sz === 'lg' ? 15 : 13.5, width: full ? '100%' : 'auto', justifyContent: full ? 'center' : 'flex-start', opacity: disabled ? .45 : 1, transition: 'all .18s', position: 'relative', overflow: 'hidden' }
  const vs: Record<string, React.CSSProperties> = {
    primary:   { background: 'linear-gradient(135deg,#6366f1,#4338ca)', color: '#fff', boxShadow: '0 4px 24px rgba(99,102,241,.45)' },
    violet:    { background: 'linear-gradient(135deg,#8b5cf6,#6d28d9)', color: '#fff', boxShadow: '0 4px 20px rgba(139,92,246,.4)' },
    secondary: { background: '#181834', color: '#e8e8ff', border: '1px solid rgba(255,255,255,.1)' },
    ghost:     { background: 'transparent', color: '#9898c8', border: '1px solid rgba(255,255,255,.1)' },
    danger:    { background: 'rgba(244,63,94,.14)', color: '#f43f5e', border: '1px solid rgba(244,63,94,.3)' },
    success:   { background: 'rgba(16,185,129,.14)', color: '#10b981', border: '1px solid rgba(16,185,129,.3)' },
    teal:      { background: 'rgba(20,184,166,.14)', color: '#14b8a6', border: '1px solid rgba(20,184,166,.3)' },
    amber:     { background: 'rgba(245,158,11,.14)', color: '#f59e0b', border: '1px solid rgba(245,158,11,.3)' },
    glass:     { background: 'rgba(255,255,255,.06)', color: '#e8e8ff', border: '1px solid rgba(255,255,255,.1)', backdropFilter: 'blur(10px)' },
  }
  return (
    <button type={type} onClick={disabled ? undefined : onClick} style={{ ...base, ...vs[v] || vs.primary, ...sx }}
      onMouseEnter={e => { if (!disabled) { const el = e.currentTarget as HTMLElement; el.style.filter = 'brightness(1.12)'; el.style.transform = 'translateY(-1px)' } }}
      onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.filter = ''; el.style.transform = '' }}>
      {icon && <span style={{ fontSize: (sz === 'lg' ? 17 : sz === 'sm' ? 14 : 15), lineHeight: 1 }}>{icon}</span>}
      {children}
    </button>
  )
}

/* ─── Card ───────────────────────────────────────────────────────────────── */
export function Card({ children, style: sx = {}, glow = false, className = '' }: { children: React.ReactNode; style?: React.CSSProperties; glow?: boolean; className?: string }) {
  return (
    <div className={`glass-card ${className}`} style={{ padding: 24, boxShadow: glow ? '0 0 0 1px rgba(99,102,241,.15),0 20px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.05)' : '0 4px 24px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.04)', ...sx }}>
      {children}
    </div>
  )
}

/* ─── SectionHead ────────────────────────────────────────────────────────── */
export function SectionHead({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
      <div>
        <h2 style={{ fontFamily: 'Instrument Serif,serif', fontSize: 27, fontWeight: 400, color: '#fff', letterSpacing: '-.01em', lineHeight: 1.2 }}>{title}</h2>
        {sub && <p style={{ color: '#505078', fontSize: 13, marginTop: 5 }}>{sub}</p>}
      </div>
      {right && <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{right}</div>}
    </div>
  )
}

/* ─── Progress Ring ──────────────────────────────────────────────────────── */
export function Ring({ pct = 0, size = 88, stroke = 7, color = '#6366f1', children }: { pct?: number; size?: number; stroke?: number; color?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const dash = (Math.min(100, pct) / 100) * circ
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', display: 'block' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#20203f" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${dash} ${circ - dash}`} style={{ transition: 'stroke-dasharray 1.1s cubic-bezier(.22,1,.36,1)', filter: `drop-shadow(0 0 6px ${color}80)` }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
    </div>
  )
}

/* ─── Progress Bar ───────────────────────────────────────────────────────── */
export function Bar({ val = 0, max = 100, color = '#6366f1', h = 6 }: { val?: number; max?: number; color?: string; h?: number }) {
  return (
    <div style={{ background: '#20203f', borderRadius: 999, height: h, overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(100, ((val || 0) / max) * 100)}%`, height: '100%', background: `linear-gradient(90deg,${color}cc,${color})`, borderRadius: 999, transition: 'width 1s cubic-bezier(.22,1,.36,1)', boxShadow: `0 0 10px ${color}50` }} />
    </div>
  )
}

/* ─── Spinner ────────────────────────────────────────────────────────────── */
export function Spinner({ size = 20 }: { size?: number }) {
  return <div className="spin" style={{ width: size, height: size, border: '2px solid rgba(255,255,255,.15)', borderTopColor: '#6366f1', borderRadius: '50%', flexShrink: 0 }} />
}

/* ─── Empty State ────────────────────────────────────────────────────────── */
export function Empty({ icon, title, sub, cta }: { icon: string; title: string; sub?: string; cta?: React.ReactNode }) {
  return (
    <div style={{ textAlign: 'center', padding: '64px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div style={{ fontSize: 44, opacity: .2, filter: 'grayscale(1)' }}>{icon}</div>
      <div>
        <div style={{ fontFamily: 'Instrument Serif,serif', fontSize: 19, color: '#9898c8', fontWeight: 400 }}>{title}</div>
        {sub && <div style={{ fontSize: 13, color: '#505078', marginTop: 5 }}>{sub}</div>}
      </div>
      {cta}
    </div>
  )
}

/* ─── Stat Card ──────────────────────────────────────────────────────────── */
export function StatCard({ label, value, sub, color = '#6366f1', icon }: { label: string; value: string | number; sub?: string; color?: string; icon?: string }) {
  return (
    <Card style={{ padding: '20px 22px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#505078', fontFamily: 'Outfit,sans-serif' }}>{label}</span>
        {icon && <span style={{ fontSize: 20, opacity: .22 }}>{icon}</span>}
      </div>
      <div style={{ fontFamily: 'Outfit,sans-serif', fontSize: 30, fontWeight: 800, color, letterSpacing: '-.03em', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: '#2a2a50', marginTop: 7, fontFamily: 'Outfit,sans-serif' }}>{sub}</div>}
    </Card>
  )
}

/* ─── Score color helpers ────────────────────────────────────────────────── */
export const sc = (s: number) => s >= 80 ? '#10b981' : s >= 50 ? '#f59e0b' : '#f43f5e'
export const statusC = (s: string) => ({ APPROVED: '#10b981', SUBMITTED: '#f59e0b', DRAFT: '#505078', REJECTED: '#f43f5e', LOCKED: '#38bdf8', COMPLETED: '#10b981', ON_TRACK: '#14b8a6', NOT_STARTED: '#505078', RESOLVED: '#10b981', OPEN: '#f59e0b' }[s] || '#505078')
