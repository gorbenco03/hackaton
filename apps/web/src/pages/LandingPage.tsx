import { useNavigate } from 'react-router-dom'
import { Logo } from '../components/ui/Logo'
import { Avatar } from '../components/ui/Avatar'
import { Icons } from '../components/ui/Icons'

const SPORTS: Record<string, { emoji: string; name: string }> = {
  football: { emoji: '⚽', name: 'Football' },
  basketball: { emoji: '🏀', name: 'Basketball' },
  tennis: { emoji: '🎾', name: 'Tennis' },
}

export default function LandingPage() {
  const navigate = useNavigate()
  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', position: 'relative', overflow: 'hidden' }}>
      {/* Top nav */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 56px' }}>
        <Logo size={20} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, color: 'var(--text-2)', fontSize: 14, fontWeight: 500 }}>
          {['How it works', 'Sports', 'Cities', 'Pricing'].map(t => <span key={t} style={{ cursor: 'pointer' }}>{t}</span>)}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => navigate('/auth')} style={{ padding: '10px 18px', borderRadius: 12, border: '1px solid var(--border-2)', background: 'transparent', color: 'var(--text-1)', fontWeight: 600, fontSize: 14 }}>Sign in</button>
          <button onClick={() => navigate('/auth')} style={{ padding: '10px 22px', borderRadius: 999, background: 'var(--lime)', color: '#0c1208', fontWeight: 600, fontSize: 14 }}>Get started</button>
        </div>
      </div>

      {/* Atmosphere */}
      <div style={{ position: 'absolute', top: -200, right: -100, width: 700, height: 700, background: 'radial-gradient(circle at center, rgba(181,255,71,0.16) 0%, transparent 60%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -100, left: -100, width: 500, height: 500, background: 'radial-gradient(circle at center, rgba(255,138,76,0.08) 0%, transparent 60%)', pointerEvents: 'none' }} />
      <div className="grid-bg" style={{ position: 'absolute', inset: 0, opacity: 0.4 }} />

      {/* Hero */}
      <div style={{ display: 'flex', height: '100%', padding: '92px 56px 0', gap: 40, position: 'relative' }}>
        {/* Left */}
        <div style={{ flex: 1.1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 999, background: 'var(--lime-soft)', color: 'var(--lime)', border: '1px solid rgba(181,255,71,0.25)', fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', alignSelf: 'flex-start', marginBottom: 22 }}>
            <span style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--lime)' }} />
            312 games happening in Bucharest tonight
          </div>
          <h1 className="disp" style={{ fontSize: 92, color: 'var(--text-1)', lineHeight: 0.92 }}>
            Find your game.<br /><span style={{ color: 'var(--lime)' }}>Just</span> show up.
          </h1>
          <p style={{ color: 'var(--text-2)', fontSize: 18, marginTop: 22, maxWidth: 480, lineHeight: 1.5 }}>
            Tap "yes" today, get matched with players nearby, captain coordinates the venue — all before you finish your coffee.
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
            <button onClick={() => navigate('/auth')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '16px 28px', borderRadius: 999, background: 'var(--lime)', color: '#0c1208', fontWeight: 600, fontSize: 15 }}>
              Start playing today {Icons.arrow}
            </button>
            <button style={{ padding: '16px 24px', borderRadius: 999, border: '1px solid var(--border-2)', background: 'transparent', color: 'var(--text-1)', fontWeight: 600, fontSize: 15 }}>Watch demo</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 36 }}>
            <div style={{ display: 'flex' }}>
              {['MA','JN','SO','KL'].map((n,i) => <div key={n} style={{ marginLeft: i ? -10 : 0 }}><Avatar name={n} size={36} /></div>)}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-2)' }}><strong style={{ color: 'var(--text-1)' }}>14,200+</strong> players matched this month</div>
          </div>
        </div>

        {/* Right — ShowUpToday card */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <div style={{ width: 380, padding: 28, borderRadius: 24, background: 'linear-gradient(180deg, #1d2030 0%, #161821 100%)', border: '1px solid var(--border-2)', boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(181,255,71,0.15)', transform: 'rotate(-2deg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 999, background: 'var(--orange-soft)', color: 'var(--orange)', border: '1px solid rgba(255,138,76,0.25)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>
                {Icons.flame} Today
              </div>
              <div className="mono" style={{ fontSize: 11, color: 'var(--text-3)' }}>17:24 · Tue</div>
            </div>
            <div className="disp" style={{ fontSize: 38, color: 'var(--text-1)', marginBottom: 6 }}>Show up<br />today?</div>
            <div style={{ color: 'var(--text-2)', fontSize: 14, marginBottom: 20 }}>5 friends already in. Pick a sport and we'll match you in minutes.</div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              {Object.entries(SPORTS).map(([k, s]) => (
                <div key={k} style={{ flex: 1, padding: '14px 0', borderRadius: 12, background: 'var(--bg-2)', border: '1px solid var(--border-1)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 22 }}>{s.emoji}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.name}</span>
                </div>
              ))}
            </div>
            <button onClick={() => navigate('/auth')} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '16px 0', borderRadius: 999, background: 'var(--lime)', color: '#0c1208', fontWeight: 600, fontSize: 16 }}>
              {Icons.check} Yes, I'm in
            </button>
            <div style={{ textAlign: 'center', marginTop: 10, fontSize: 12, color: 'var(--text-3)', cursor: 'pointer' }}>Not today</div>
          </div>

          {/* Floating notifs */}
          <div style={{ position: 'absolute', bottom: 60, left: 0, padding: '12px 16px', borderRadius: 14, background: 'var(--bg-1)', border: '1px solid var(--border-2)', boxShadow: '0 12px 36px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', gap: 12, transform: 'rotate(3deg)', minWidth: 240 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--lime-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--lime)' }}>{Icons.spark}</div>
            <div><div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Match found</div><div style={{ fontSize: 13, color: 'var(--text-1)', fontWeight: 600 }}>Basketball · 8 players</div></div>
          </div>
          <div style={{ position: 'absolute', top: 80, right: 30, padding: '12px 16px', borderRadius: 14, background: 'var(--bg-1)', border: '1px solid var(--border-2)', boxShadow: '0 12px 36px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', gap: 12, transform: 'rotate(-4deg)' }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--gold-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)' }}>{Icons.crown}</div>
            <div><div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Captain</div><div style={{ fontSize: 13, color: 'var(--text-1)', fontWeight: 600 }}>You're up. Pick a court.</div></div>
          </div>
        </div>
      </div>
    </div>
  )
}
