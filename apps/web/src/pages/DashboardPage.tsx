import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Sidebar } from '../components/layout/Sidebar'
import { TopBar } from '../components/layout/TopBar'
import { Avatar } from '../components/ui/Avatar'
import { Icons } from '../components/ui/Icons'
import { api } from '../lib/api'

const SPORT_META: Record<string, { emoji: string; color: string }> = {
  football:      { emoji: '⚽', color: 'var(--sp-football)' },
  basketball:    { emoji: '🏀', color: 'var(--sp-basketball)' },
  tennis:        { emoji: '🎾', color: 'var(--sp-tennis)' },
  volleyball:    { emoji: '🏐', color: 'var(--sp-volleyball)' },
  running:       { emoji: '🏃', color: 'var(--sp-running)' },
  cycling:       { emoji: '🚴', color: 'var(--sp-cycling)' },
  swimming:      { emoji: '🏊', color: 'var(--sp-swimming)' },
  badminton:     { emoji: '🏸', color: 'var(--sp-badminton)' },
  'table-tennis':{ emoji: '🏓', color: '#5BC0FF' },
  rugby:         { emoji: '🏉', color: '#FF8A4C' },
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)

  const { data: availability } = useQuery({ queryKey: ['availability-today'], queryFn: () => api.get('/api/availability/today').then(r => r.data), retry: false })
  const { data: activeMatch } = useQuery({ queryKey: ['active-match'], queryFn: () => api.get('/api/matches/active').then(r => r.data), retry: false })

  const { data: nearbyEvents = [] } = useQuery<any[]>({
    queryKey: ['nearby-events', coords?.lat, coords?.lng],
    queryFn: () => api.get(`/api/events/nearby?lat=${coords!.lat}&lng=${coords!.lng}&radius=50`).then(r => r.data),
    enabled: !!coords,
    retry: false,
  })

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setCoords({ lat: 44.4268, lng: 26.1025 }), // fallback: Bucharest
      )
    } else {
      setCoords({ lat: 44.4268, lng: 26.1025 })
    }
  }, [])

  const setAvailability = useMutation({ mutationFn: (status: string) => api.post('/api/availability/today', { status }) })

  const todayStatus = availability?.status || 'PENDING'

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <TopBar />
        <div className="no-scroll" style={{ flex: 1, padding: 32, overflow: 'auto', display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 20 }}>
          {/* LEFT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* ShowUpToday hero */}
            <div style={{ position: 'relative', overflow: 'hidden', padding: 32, borderRadius: 24, background: 'linear-gradient(135deg, #1d2030 0%, #161821 60%, #1a1d28 100%)', border: '1px solid var(--border-2)', boxShadow: '0 0 0 1px rgba(181,255,71,0.18), 0 20px 60px rgba(0,0,0,0.4)' }}>
              <div style={{ position: 'absolute', top: -80, right: -80, width: 320, height: 320, background: 'radial-gradient(circle, rgba(181,255,71,0.18) 0%, transparent 65%)', pointerEvents: 'none' }} />
              <div className="grid-bg" style={{ position: 'absolute', inset: 0, opacity: 0.5 }} />
              <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', gap: 32 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 999, background: 'var(--orange-soft)', color: 'var(--orange)', border: '1px solid rgba(255,138,76,0.25)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', marginBottom: 16 }}>
                    {Icons.flame} Tonight, 5pm – 10pm
                  </div>
                  <h2 className="disp" style={{ fontSize: 64, marginBottom: 6 }}>
                    Show up <span style={{ color: 'var(--lime)' }}>today?</span>
                  </h2>
                  <p style={{ color: 'var(--text-2)', fontSize: 15, marginBottom: 22, maxWidth: 460 }}>
                    Tap once. We'll group you with 5–13 nearby players — captain figures out the rest.
                  </p>
                  {todayStatus === 'YES' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 20px', borderRadius: 999, background: 'var(--lime-soft)', border: '1px solid rgba(181,255,71,0.4)', color: 'var(--lime)', fontWeight: 600, fontSize: 15, width: 'fit-content' }}>
                      {Icons.check} You're in for today!
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button onClick={() => setAvailability.mutate('YES')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '16px 30px', borderRadius: 999, background: 'var(--lime)', color: '#0c1208', fontWeight: 600, fontSize: 15 }}>
                        {Icons.check} Yes, I'm in
                      </button>
                      <button onClick={() => setAvailability.mutate('NO')} style={{ padding: '16px 26px', borderRadius: 999, border: '1px solid var(--border-2)', background: 'transparent', color: 'var(--text-1)', fontWeight: 600 }}>Not today</button>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase' }}>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  <div style={{ display: 'flex' }}>
                    {['MA','JN','SO','KL'].map((n,i) => <div key={n} style={{ marginLeft: i ? -8 : 0 }}><Avatar name={n} size={26} /></div>)}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>players active tonight</div>
                </div>
              </div>
            </div>

            {/* Active match */}
            {activeMatch && (
              <div style={{ borderRadius: 20, background: 'var(--bg-1)', border: '1px solid var(--border-1)', overflow: 'hidden' }}>
                <div style={{ padding: '14px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(110,168,255,0.08)', borderBottom: '1px solid var(--border-1)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--blue)', boxShadow: '0 0 8px var(--blue)', display: 'inline-block' }} />
                    <span className="mono" style={{ fontSize: 11, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Match active</span>
                  </div>
                </div>
                <div style={{ padding: 22, display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div style={{ width: 64, height: 64, borderRadius: 16, background: 'rgba(255,138,76,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>
                    {SPORT_META[activeMatch.sport?.icon]?.emoji || '🏅'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 2 }}>{activeMatch.sport?.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-2)' }}>Status: {activeMatch.status}</div>
                  </div>
                  <button onClick={() => navigate(`/app/match/${activeMatch.id}`)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, background: 'var(--lime)', color: '#0c1208', fontWeight: 600, fontSize: 13 }}>
                    View match {Icons.arrow}
                  </button>
                </div>
              </div>
            )}

            {/* Nearby events */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <h3 className="disp" style={{ fontSize: 22 }}>Nearby events</h3>
                <span onClick={() => navigate('/app/explore')} style={{ fontSize: 13, color: 'var(--text-2)', cursor: 'pointer' }}>See all →</span>
              </div>
              {nearbyEvents.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  {nearbyEvents.slice(0, 3).map((e: any) => {
                    const meta = SPORT_META[e.sport?.icon] || { emoji: '🏅', color: 'var(--lime)' }
                    const spotsLeft = (e.maxPlayers || 10) - (e.currentPlayers || 0)
                    return (
                      <div key={e.id} style={{ padding: 16, borderRadius: 20, background: 'var(--bg-1)', border: '1px solid var(--border-1)', cursor: 'pointer' }} onClick={() => navigate('/app/explore')}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                          <div style={{ width: 38, height: 38, borderRadius: 10, background: `${meta.color}1A`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{meta.emoji}</div>
                          <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.05)', color: 'var(--text-2)', fontSize: 11, fontWeight: 600, border: '1px solid var(--border-1)' }}>{spotsLeft} spot{spotsLeft !== 1 ? 's' : ''}</span>
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{e.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 12 }}>
                          {e.scheduledAt ? new Date(e.scheduledAt).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : 'Time TBD'}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Avatar name={e.createdBy?.name?.slice(0,2) || 'U'} size={26} />
                          <span style={{ fontSize: 12, color: 'var(--lime)', fontWeight: 600, cursor: 'pointer' }}>Join →</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div style={{ padding: 24, borderRadius: 20, background: 'var(--bg-1)', border: '1px solid var(--border-1)', textAlign: 'center', color: 'var(--text-3)', fontSize: 14 }}>
                  {coords ? 'No events nearby yet. Create one!' : 'Getting your location...'}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Stats */}
            <div style={{ padding: 22, borderRadius: 20, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h3 className="disp" style={{ fontSize: 18 }}>Your week</h3>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 999, background: 'var(--orange-soft)', color: 'var(--orange)', border: '1px solid rgba(255,138,76,0.25)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>
                  {Icons.flame} 7-day streak
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
                {[['12','Matches'],['3','Sports'],['2,440','Points']].map(([n,l]) => (
                  <div key={l} style={{ padding: 12, borderRadius: 12, background: 'var(--bg-2)', border: '1px solid var(--border-1)' }}>
                    <div className="disp" style={{ fontSize: 32, color: 'var(--lime)' }}>{n}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2 }}>{l}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 14, display: 'flex', gap: 4 }}>
                {[1,1,1,1,1,0,0].map((d,i) => (
                  <div key={i} style={{ flex: 1, height: 32, borderRadius: 6, background: d ? 'var(--lime)' : 'var(--bg-2)', opacity: d ? 0.7 + i * 0.04 : 1 }} />
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 10, color: 'var(--text-3)', fontWeight: 600 }}>
                {['M','T','W','T','F','S','S'].map((d,i) => <span key={i}>{d}</span>)}
              </div>
            </div>
            {/* Activity */}
            <div style={{ padding: 22, borderRadius: 20, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
              <h3 className="disp" style={{ fontSize: 18, marginBottom: 14 }}>Activity</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { icon: Icons.crown, color: 'var(--gold)', t: 'Maya was made captain', sub: 'Basketball · 4m ago' },
                  { icon: Icons.spark, color: 'var(--lime)', t: 'New match: Tennis doubles', sub: '3 of 4 confirmed · 12m ago' },
                  { icon: Icons.poll,  color: 'var(--blue)', t: 'Poll: venue vote open', sub: '18m ago' },
                  { icon: Icons.trophy,color: 'var(--orange)', t: 'Achievement unlocked', sub: '+200 pts' },
                ].map((a,i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--bg-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: a.color, flexShrink: 0 }}>{a.icon}</div>
                    <div><div style={{ fontSize: 13, fontWeight: 600 }}>{a.t}</div><div style={{ fontSize: 11, color: 'var(--text-3)' }}>{a.sub}</div></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
