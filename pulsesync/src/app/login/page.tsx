'use client'
import { useState, useEffect } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

const ROLE_PORTALS = [
  {
    role: 'EMPLOYEE',
    label: 'Employee',
    icon: '◎',
    desc: 'Access your goals, submit quarterly check-ins, and get AI-powered performance insights.',
    color: '#6366f1',
    accounts: [
      { name: 'Alice Chen', email: 'alice@pulsesync.ai', pass: 'alice123', title: 'Senior Engineer' },
      { name: 'Bob Rajan', email: 'bob@pulsesync.ai', pass: 'bob123', title: 'Account Executive' },
      { name: 'Priya Nair', email: 'priya@pulsesync.ai', pass: 'priya123', title: 'Operations Analyst' },
      { name: 'Vikram Patel', email: 'vikram@pulsesync.ai', pass: 'vikram123', title: 'Full-Stack Developer' },
      { name: 'Lena Kovacs', email: 'lena@pulsesync.ai', pass: 'lena123', title: 'Sales Specialist' },
    ],
  },
  {
    role: 'MANAGER',
    label: 'Manager',
    icon: '◈',
    desc: 'Review team goals, conduct approvals, add structured check-in feedback, and track progress.',
    color: '#14b8a6',
    accounts: [
      { name: 'David Kim', email: 'david@pulsesync.ai', pass: 'david123', title: 'Engineering Manager' },
      { name: 'Sara Mehta', email: 'sara@pulsesync.ai', pass: 'sara123', title: 'Sales Manager' },
      { name: 'James Osei', email: 'james@pulsesync.ai', pass: 'james123', title: 'Operations Manager' },
    ],
  },
  {
    role: 'ADMIN',
    label: 'Admin / HR',
    icon: '⬡',
    desc: 'Full org-wide control — cycle management, audit trails, reports, escalations, and analytics.',
    color: '#f43f5e',
    accounts: [
      { name: 'Riya Sharma', email: 'admin@pulsesync.ai', pass: 'admin123', title: 'HR Administrator' },
    ],
  },
]

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'welcome' | 'login'>('welcome')
  const [selectedPortal, setSelectedPortal] = useState<typeof ROLE_PORTALS[0] | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await signIn('credentials', { email, password, redirect: false })
      if (res?.error) {
        setError('Invalid email or password. Try the demo accounts below.')
      } else {
        toast.success('Welcome to PulseSync AI!')
        router.push('/dashboard')
        router.refresh()
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const fillCreds = (acc: { email: string; pass: string }) => {
    setEmail(acc.email)
    setPassword(acc.pass)
    setError('')
  }

  // Welcome screen
  if (mode === 'welcome') {
    return (
      <div style={{ minHeight:'100vh', background:'#04040f', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'40px 20px', position:'relative', overflow:'hidden' }}>
        {/* Ambient blobs */}
        {[{x:'8%',y:'15%',c:'#6366f1'},{x:'78%',y:'65%',c:'#8b5cf6'},{x:'55%',y:'5%',c:'#14b8a6'}].map((b,i) => (
          <div key={i} style={{ position:'absolute', left:b.x, top:b.y, width:600, height:600, borderRadius:'50%', background:b.c, opacity:.04, filter:'blur(130px)', pointerEvents:'none' }}/>
        ))}
        <div style={{ position:'absolute', left:0, right:0, height:'1px', background:'linear-gradient(90deg,transparent,rgba(99,102,241,.3),transparent)', animation:'scanline 8s linear infinite', pointerEvents:'none', top:0 }}/>

        <div className="anim" style={{ position:'relative', zIndex:2, textAlign:'center', maxWidth:980, width:'100%' }}>
          {/* Logo */}
          <div className="float-anim" style={{ marginBottom:48 }}>
            <div style={{ width:80, height:80, borderRadius:24, margin:'0 auto 20px', background:'linear-gradient(135deg,#6366f1,#14b8a6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:40, fontWeight:900, color:'#fff', boxShadow:'0 0 0 1px rgba(255,255,255,.1),0 24px 80px rgba(99,102,241,.55)', fontFamily:'Outfit,sans-serif' }}>P</div>
            <h1 style={{ fontFamily:'Outfit,sans-serif', fontSize:48, fontWeight:900, color:'#fff', letterSpacing:'-.05em', lineHeight:1 }}>PulseSync<span style={{ color:'#a5b4fc' }}> AI</span></h1>
            <p style={{ fontSize:13, color:'#505078', marginTop:12, letterSpacing:'.18em', textTransform:'uppercase', fontWeight:500 }}>Align Goals · Accelerate Performance</p>
          </div>

          <p className="d2 anim" style={{ fontSize:12, color:'#2a2a50', fontWeight:600, letterSpacing:'.14em', textTransform:'uppercase', marginBottom:28 }}>Select your portal to sign in</p>

          <div className="d3 anim" style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:20, marginBottom:48 }}>
            {ROLE_PORTALS.map((portal, i) => (
              <div key={portal.role} className={`hover-scale d${i+2} anim`}
                onClick={() => { setSelectedPortal(portal); setMode('login'); setEmail(''); setPassword(''); setError(''); }}
                style={{ background:'rgba(255,255,255,.03)', border:`1px solid ${portal.color}22`, borderRadius:22, padding:'32px 26px', cursor:'pointer', textAlign:'left', boxShadow:'0 8px 32px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.05)', transition:'all .22s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.cssText += `border-color:${portal.color}55;background:${portal.color}08;box-shadow:0 24px 64px rgba(0,0,0,.5),0 0 40px ${portal.color}18`; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.cssText = `background:rgba(255,255,255,.03);border:1px solid ${portal.color}22;border-radius:22px;padding:32px 26px;cursor:pointer;text-align:left;box-shadow:0 8px 32px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.05);transition:all .22s`; }}
              >
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 }}>
                  <div style={{ width:54, height:54, borderRadius:16, background:`${portal.color}18`, border:`1px solid ${portal.color}35`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, color:portal.color }}>
                    {portal.icon}
                  </div>
                  <span style={{ fontSize:10, background:`${portal.color}18`, color:portal.color, border:`1px solid ${portal.color}30`, borderRadius:6, padding:'2px 8px', fontWeight:700, letterSpacing:'.06em' }}>
                    {portal.accounts.length} {portal.accounts.length === 1 ? 'user' : 'users'}
                  </span>
                </div>
                <h3 style={{ fontFamily:'Outfit,sans-serif', fontSize:22, fontWeight:700, color:'#fff', marginBottom:10 }}>{portal.label}</h3>
                <p style={{ fontSize:13, color:'#505078', lineHeight:1.65, marginBottom:20, fontWeight:300 }}>{portal.desc}</p>
                <div style={{ display:'flex', alignItems:'center', gap:6, color:portal.color, fontSize:13, fontWeight:600 }}>
                  Sign in <span style={{ fontSize:18 }}>→</span>
                </div>
              </div>
            ))}
          </div>

          <div className="d6 anim" style={{ fontSize:11, color:'#2a2a50' }}>
            Powered by <span style={{ color:'#a5b4fc', fontWeight:600 }}>Claude AI</span> (Anthropic) · ATOMQUEST HACKATHON 1.0 · Built with Next.js 15
          </div>
        </div>
      </div>
    )
  }

  // Login form
  const portal = selectedPortal!
  return (
    <div style={{ minHeight:'100vh', background:'#04040f', display:'flex', alignItems:'center', justifyContent:'center', padding:20, position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', left:'-10%', top:'20%', width:600, height:600, borderRadius:'50%', background:portal.color, opacity:.04, filter:'blur(140px)', pointerEvents:'none' }}/>
      <div style={{ position:'absolute', right:'-5%', bottom:'10%', width:400, height:400, borderRadius:'50%', background:'#8b5cf6', opacity:.03, filter:'blur(100px)', pointerEvents:'none' }}/>

      <div className="anim-scale" style={{ width:'100%', maxWidth:500, position:'relative', zIndex:2 }}>
        <button onClick={() => setMode('welcome')} style={{ background:'none', border:'none', color:'#505078', fontSize:13, marginBottom:24, display:'flex', alignItems:'center', gap:6, fontWeight:500, padding:0, cursor:'pointer', fontFamily:'Outfit,sans-serif' }}>
          ← Back to portal selection
        </button>

        <div className="glass-card" style={{ padding:'44px 48px' }}>
          {/* Brand */}
          <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:36 }}>
            <div style={{ width:44, height:44, borderRadius:14, background:'linear-gradient(135deg,#6366f1,#14b8a6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:900, color:'#fff', boxShadow:'0 8px 24px rgba(99,102,241,.4)', flexShrink:0, fontFamily:'Outfit,sans-serif' }}>P</div>
            <div>
              <div style={{ fontSize:17, fontWeight:700, color:'#fff', letterSpacing:'-.02em', fontFamily:'Outfit,sans-serif' }}>PulseSync AI</div>
              <div style={{ fontSize:11, color:'#505078', letterSpacing:'.08em', fontWeight:500, textTransform:'uppercase', marginTop:1 }}>{portal.label} Portal</div>
            </div>
          </div>

          <h2 style={{ fontFamily:'Instrument Serif,serif', fontSize:32, fontWeight:400, color:'#fff', lineHeight:1.2, marginBottom:6 }}>Welcome back</h2>
          <p style={{ fontSize:14, color:'#505078', marginBottom:32, fontWeight:300 }}>Sign in to your <span style={{ color:portal.color, fontWeight:600 }}>{portal.label}</span> account</p>

          <form onSubmit={handleLogin} style={{ display:'flex', flexDirection:'column', gap:16, marginBottom:20 }}>
            <div>
              <label style={{ fontSize:11, fontWeight:600, color:'#505078', letterSpacing:'.08em', textTransform:'uppercase', display:'block', marginBottom:8 }}>Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@pulsesync.ai" required autoFocus />
            </div>
            <div>
              <label style={{ fontSize:11, fontWeight:600, color:'#505078', letterSpacing:'.08em', textTransform:'uppercase', display:'block', marginBottom:8 }}>Password</label>
              <div style={{ position:'relative' }}>
                <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required style={{ paddingRight:50 }} />
                <button type="button" onClick={() => setShowPass(v => !v)} style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'#505078', fontSize:16, cursor:'pointer', padding:4 }}>
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            {error && (
              <div className="anim" style={{ background:'rgba(244,63,94,.1)', border:'1px solid rgba(244,63,94,.3)', borderRadius:10, padding:'10px 14px', fontSize:13, color:'#f43f5e', display:'flex', gap:8 }}>
                <span style={{ flexShrink:0 }}>✕</span>{error}
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              padding:'13px 28px', fontSize:15, fontWeight:700, borderRadius:12,
              background: loading ? '#4338ca' : 'linear-gradient(135deg,#6366f1,#4338ca)',
              color:'#fff', border:'none', cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow:'0 4px 24px rgba(99,102,241,.45)', display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              transition:'all .2s', fontFamily:'Outfit,sans-serif',
            }}>
              {loading ? (
                <><div className="spin" style={{ width:18, height:18, border:'2px solid rgba(255,255,255,.3)', borderTopColor:'#fff', borderRadius:'50%' }}/>Signing in…</>
              ) : <>Sign in to {portal.label} Portal <span style={{ fontSize:18 }}>→</span></>}
            </button>
          </form>

          {/* Demo accounts */}
          <div style={{ borderTop:'1px solid rgba(255,255,255,.055)', paddingTop:24 }}>
            <div style={{ fontSize:11, color:'#2a2a50', fontWeight:600, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:14 }}>Demo Accounts — Click to fill credentials</div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {portal.accounts.map(acc => (
                <button key={acc.email} type="button" onClick={() => fillCreds({ email: acc.email, pass: acc.pass })} style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  background:'#111128', border:'1px solid rgba(255,255,255,.10)', borderRadius:11,
                  padding:'11px 16px', textAlign:'left', width:'100%', cursor:'pointer',
                  transition:'all .15s', fontFamily:'Outfit,sans-serif',
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${portal.color}50`; (e.currentTarget as HTMLElement).style.background = '#181834'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,.10)'; (e.currentTarget as HTMLElement).style.background = '#111128'; }}
                >
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, color:'#e8e8ff' }}>{acc.name}</div>
                    <div style={{ fontSize:11, color:'#505078', marginTop:1 }}>{acc.title} · {acc.email}</div>
                  </div>
                  <div style={{ fontSize:11, color:'#2a2a50', fontFamily:'Fira Code,monospace' }}>{acc.pass}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
