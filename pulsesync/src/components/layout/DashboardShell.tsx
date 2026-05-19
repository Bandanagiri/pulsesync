'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import type { Session } from 'next-auth'

const NAV_ITEMS = {
  EMPLOYEE: [
    { href: '/dashboard', label: 'Dashboard', icon: '⬡', exact: true },
    { href: '/dashboard/goals', label: 'My Goals', icon: '◎' },
    { href: '/dashboard/checkins', label: 'Check-ins', icon: '✓' },
    { href: '/dashboard/insights', label: 'AI Insights', icon: '✦', ai: true },
  ],
  MANAGER: [
    { href: '/dashboard', label: 'Dashboard', icon: '⬡', exact: true },
    { href: '/dashboard/approvals', label: 'Approvals', icon: '⊞' },
    { href: '/dashboard/team', label: 'Team View', icon: '◈' },
    { href: '/dashboard/checkins', label: 'Check-ins', icon: '✓' },
    { href: '/dashboard/analytics', label: 'Analytics', icon: '≋' },
  ],
  ADMIN: [
    { href: '/dashboard', label: 'Command Center', icon: '⬡', exact: true },
    { href: '/dashboard/cycles', label: 'Cycle Mgmt', icon: '↻' },
    { href: '/dashboard/users', label: 'Org Hierarchy', icon: '◈' },
    { href: '/dashboard/audit', label: 'Audit Trail', icon: '⊡' },
    { href: '/dashboard/escalations', label: 'Escalations', icon: '▲' },
    { href: '/dashboard/reports', label: 'Reports', icon: '↓' },
    { href: '/dashboard/analytics', label: 'Analytics', icon: '≋' },
  ],
}

export function DashboardShell({ children, session }: { children: React.ReactNode; session: Session }) {
  const pathname = usePathname()
  const user = session.user as any
  const role: 'EMPLOYEE' | 'MANAGER' | 'ADMIN' = user?.role || 'EMPLOYEE'
  const navItems = NAV_ITEMS[role] || NAV_ITEMS.EMPLOYEE
  const roleColor = role === 'ADMIN' ? '#f43f5e' : role === 'MANAGER' ? '#14b8a6' : '#6366f1'

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href) && (href !== '/dashboard' || pathname === '/dashboard')

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#04040f' }}>
      {/* Sidebar */}
      <aside style={{ width: 234, background: '#070714', borderRight: '1px solid rgba(255,255,255,.055)', display: 'flex', flexDirection: 'column', flexShrink: 0, position: 'sticky', top: 0, height: '100vh', overflowY: 'auto' }}>
        {/* Brand */}
        <div style={{ padding: '22px 20px 18px', borderBottom: '1px solid rgba(255,255,255,.055)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: 'linear-gradient(135deg,#6366f1,#14b8a6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 900, color: '#fff', boxShadow: '0 4px 16px rgba(99,102,241,.5)', flexShrink: 0, fontFamily: 'Outfit,sans-serif' }}>P</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#fff', letterSpacing: '-.03em', fontFamily: 'Outfit,sans-serif' }}>PulseSync</div>
              <div style={{ fontSize: 10, color: '#2a2a50', fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase' }}>AI · PERFORMANCE</div>
            </div>
          </div>
        </div>

        {/* User */}
        <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,.055)', display: 'flex', alignItems: 'center', gap: 11 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg,${user?.hue || '#6366f1'}55,${user?.hue || '#6366f1'}18)`, border: `1.5px solid ${user?.hue || '#6366f1'}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: user?.hue || '#a5b4fc', flexShrink: 0 }}>
            {user?.avatar || user?.name?.[0] || '?'}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#e8e8ff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'Outfit,sans-serif' }}>{user?.name}</div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 2 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: `${roleColor}14`, color: roleColor, border: `1px solid ${roleColor}30`, borderRadius: 6, padding: '1px 7px', fontSize: 10, fontWeight: 600, letterSpacing: '.04em' }}>
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: roleColor }}/>
                {role}
              </span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '14px 10px' }}>
          <div style={{ fontSize: 10, color: '#2a2a50', fontWeight: 700, letterSpacing: '.12em', padding: '4px 10px 8px', textTransform: 'uppercase', fontFamily: 'Outfit,sans-serif' }}>Navigation</div>
          {navItems.map(item => {
            const active = isActive(item.href, item.exact)
            return (
              <Link key={item.href} href={item.href} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 12px', borderRadius: 11, marginBottom: 2,
                background: active ? `${roleColor}16` : 'transparent',
                color: active ? roleColor : '#505078',
                border: `1px solid ${active ? roleColor + '30' : 'transparent'}`,
                fontWeight: active ? 600 : 400, fontSize: 13.5,
                textDecoration: 'none', transition: 'all .15s',
                fontFamily: 'Outfit,sans-serif',
              }}>
                <span style={{ fontSize: 14, width: 20, textAlign: 'center', opacity: active ? 1 : .6 }}>{item.icon}</span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {(item as any).ai && <span style={{ fontSize: 9, background: 'rgba(99,102,241,.28)', color: '#a5b4fc', padding: '1px 6px', borderRadius: 4, fontWeight: 700, letterSpacing: '.05em' }}>AI</span>}
                {active && <span style={{ width: 4, height: 4, borderRadius: '50%', background: roleColor, flexShrink: 0 }}/>}
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div style={{ padding: '12px 12px 20px', borderTop: '1px solid rgba(255,255,255,.055)' }}>
          <button onClick={() => signOut({ callbackUrl: '/login' })} style={{
            width: '100%', padding: '9px 14px', borderRadius: 10, background: 'transparent',
            color: '#505078', border: '1px solid rgba(255,255,255,.1)', fontSize: 13, fontWeight: 500,
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all .15s',
            fontFamily: 'Outfit,sans-serif',
          }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#111128'; (e.currentTarget as HTMLElement).style.color = '#e8e8ff'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#505078'; }}
          >
            ↩ <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', maxHeight: '100vh', overflow: 'auto' }}>
        {/* Topbar */}
        <header style={{ background: 'rgba(7,7,20,.9)', borderBottom: '1px solid rgba(255,255,255,.055)', padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(20px)' }}>
          <div>
            <div style={{ fontFamily: 'Outfit,sans-serif', fontSize: 17, fontWeight: 600, color: '#fff', letterSpacing: '-.02em' }}>
              {navItems.find(i => isActive(i.href, i.exact))?.label || 'Dashboard'}
            </div>
            <div style={{ fontSize: 11, color: '#505078', marginTop: 2 }}>{user?.departmentName || 'PulseSync'} · FY 2025-26</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(20,184,166,.1)', border: '1px solid rgba(20,184,166,.25)', borderRadius: 10, padding: '6px 14px' }}>
              <span className="pulse-dot" style={{ width: 6, height: 6, borderRadius: '50%', background: '#14b8a6', display: 'inline-block' }}/>
              <span style={{ fontSize: 12, color: '#14b8a6', fontWeight: 500, fontFamily: 'Outfit,sans-serif' }}>Q2 Active</span>
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: `${roleColor}14`, color: roleColor, border: `1px solid ${roleColor}30`, borderRadius: 8, padding: '4px 10px', fontSize: 11, fontWeight: 600, letterSpacing: '.04em' }}>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: roleColor }}/>
              {role}
            </span>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: `linear-gradient(135deg,${user?.hue || '#6366f1'}55,${user?.hue || '#6366f1'}18)`, border: `1.5px solid ${user?.hue || '#6366f1'}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: user?.hue || '#a5b4fc' }}>
              {user?.avatar || user?.name?.[0] || '?'}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '30px 34px', overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
