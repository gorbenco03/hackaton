import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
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
  const qc = useQueryClient()
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [triggerMsg, setTriggerMsg] = useState<string | null>(null)
  const [showSportPicker, setShowSportPicker] = useState(false)
  const [selectedSportForTonight, setSelectedSportForTonight] = useState<{ id: string; name: string; icon: string } | null>(null)

  const { data: availability } = useQuery({ queryKey: ['availability-today'], queryFn: () => api.get('/api/availability/today').then(r => r.data), retry: false })
  const { data: mySports = [] } = useQuery<{ sport: { id: string; name: string; icon: string }; skillLevel: string }[]>({
    queryKey: ['my-sports'],
    queryFn: () => api.get('/api/users/me/sports').then(r => r.data),
    retry: false,
  })
  const { data: activeMatch } = useQuery({ queryKey: ['active-match'], queryFn: () => api.get('/api/matches/active').then(r => r.data), retry: false })
  const { data: stats } = useQuery<{ matchesPlayed: number; currentStreak: number; achievements: any[] }>({
    queryKey: ['my-stats'],
    queryFn: () => api.get('/api/users/me/stats').then(r => r.data),
    retry: false,
  })
  const { data: notifications = [] } = useQuery<any[]>({
    queryKey: ['notifications'],
    queryFn: () => api.get('/api/notifications').then(r => r.data),
    retry: false,
  })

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

  const setAvailability = useMutation({
    mutationFn: (status: string) => api.post('/api/availability/today', { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['availability-today'] })
      qc.invalidateQueries({ queryKey: ['active-match'] })
    },
  })
  const triggerMatching = useMutation({
    mutationFn: () => api.post('/api/matches/trigger'),
    onSuccess: () => {
      setTriggerMsg('Matching triggered! Check back in a moment.')
      qc.invalidateQueries({ queryKey: ['active-match'] })
      setTimeout(() => setTriggerMsg(null), 4000)
    },
    onError: () => setTriggerMsg('Error — make sure you set availability to YES first.'),
  })

  const todayStatus = availability?.status || 'PENDING'

  const NOTIF_ICON: Record<string, { icon: React.ReactNode; color: string }> = {
    MATCH_FOUND:          { icon: Icons.spark,  color: 'var(--lime)' },
    MATCH_CONFIRMED:      { icon: Icons.check,  color: 'var(--success)' },
    CAPTAIN_ASSIGNED:     { icon: Icons.crown,  color: 'var(--gold)' },
    POLL_CREATED:         { icon: Icons.poll,   color: 'var(--blue)' },
    ACHIEVEMENT_UNLOCKED: { icon: Icons.trophy, color: 'var(--orange)' },
    SHOW_UP_TODAY:        { icon: Icons.flame,  color: 'var(--orange)' },
  }

  function timeAgo(iso: string) {
    const diff = Date.now() - new Date(iso).getTime()
    const m = Math.floor(diff / 60000)
    if (m < 60) return `${m}m ago`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h}h ago`
    return `${Math.floor(h / 24)}d ago`
  }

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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 20px', borderRadius: 999, background: 'var(--lime-soft)', border: '1px solid rgba(181,255,71,0.4)', color: 'var(--lime)', fontWeight: 600, fontSize: 15 }}>
                        {Icons.check} You're in{selectedSportForTonight ? ` for ${selectedSportForTonight.name}` : ' for tonight'}!
                      </div>
                      <button onClick={() => setAvailability.mutate('NO')} style={{ padding: '14px 20px', borderRadius: 999, border: '1px solid rgba(255,110,110,0.3)', background: 'transparent', color: 'var(--danger)', fontWeight: 600, fontSize: 14 }}>Cancel</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button onClick={() => mySports.length > 1 ? setShowSportPicker(true) : setAvailability.mutate('YES')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '16px 30px', borderRadius: 999, background: 'var(--lime)', color: '#0c1208', fontWeight: 600, fontSize: 15 }}>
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
                    const spotsLeft = (e.maxPlayers || 10) - (e.participants?.length || 0)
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
                <h3 className="disp" style={{ fontSize: 18 }}>Your stats</h3>
                {(stats?.currentStreak ?? 0) > 0 && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 999, background: 'var(--orange-soft)', color: 'var(--orange)', border: '1px solid rgba(255,138,76,0.25)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>
                    {Icons.flame} {stats?.currentStreak}-day streak
                  </div>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }}>
                {[
                  [String(stats?.matchesPlayed ?? 0), 'Matches'],
                  [String(stats?.currentStreak ?? 0), 'Streak'],
                ].map(([n,l]) => (
                  <div key={l} style={{ padding: 12, borderRadius: 12, background: 'var(--bg-2)', border: '1px solid var(--border-1)' }}>
                    <div className="disp" style={{ fontSize: 32, color: 'var(--lime)' }}>{n}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dev: Trigger Matching */}
            <div style={{ padding: 18, borderRadius: 18, background: 'var(--bg-1)', border: '1px dashed var(--border-2)' }}>
              <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                🛠 Dev tools
              </div>
              <button
                onClick={() => triggerMatching.mutate()}
                disabled={triggerMatching.isPending}
                style={{ width: '100%', padding: '12px 0', borderRadius: 12, background: triggerMatching.isPending ? 'var(--bg-2)' : 'rgba(181,255,71,0.12)', border: '1px solid rgba(181,255,71,0.3)', color: 'var(--lime)', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
              >
                {triggerMatching.isPending ? 'Running...' : '⚡ Trigger Matching Engine'}
              </button>
              {triggerMsg && (
                <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-2)', padding: '8px 12px', borderRadius: 8, background: 'var(--bg-2)' }}>{triggerMsg}</div>
              )}
            </div>

            {/* Activity */}
            <div style={{ padding: 22, borderRadius: 20, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
              <h3 className="disp" style={{ fontSize: 18, marginBottom: 14 }}>Activity</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {notifications.length > 0 ? notifications.slice(0, 5).map((n: any) => {
                  const cfg = NOTIF_ICON[n.type] || { icon: Icons.spark, color: 'var(--lime)' }
                  return (
                    <div key={n.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--bg-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: cfg.color, flexShrink: 0 }}>{cfg.icon}</div>
                      <div><div style={{ fontSize: 13, fontWeight: 600 }}>{n.title}</div><div style={{ fontSize: 11, color: 'var(--text-3)' }}>{timeAgo(n.createdAt)}</div></div>
                    </div>
                  )
                }) : (
                  <div style={{ fontSize: 13, color: 'var(--text-3)', textAlign: 'center', padding: 12 }}>No activity yet. Join a match!</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sport picker modal */}
      {showSportPicker && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} onClick={() => setShowSportPicker(false)}>
          <div style={{ width: 420, padding: 32, borderRadius: 28, background: 'var(--bg-1)', border: '1px solid var(--border-2)', boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }} onClick={e => e.stopPropagation()}>
            <div style={{ fontWeight: 700, fontSize: 22, marginBottom: 6 }}>What do you want to play tonight?</div>
            <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 24 }}>We'll match you with players for the selected sport.</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
              {mySports.map(({ sport, skillLevel }) => {
                const meta = SPORT_META[sport.icon] || { emoji: '🏅', color: 'var(--lime)' }
                return (
                  <button key={sport.id} onClick={() => { setSelectedSportForTonight(sport); setShowSportPicker(false); setAvailability.mutate('YES') }} style={{ padding: '18px 14px', borderRadius: 16, background: `${meta.color}18`, border: `1.5px solid ${meta.color}40`, cursor: 'pointer', textAlign: 'left' }}>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{meta.emoji}</div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-1)' }}>{sport.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{skillLevel.charAt(0) + skillLevel.slice(1).toLowerCase()}</div>
                  </button>
                )
              })}
            </div>
            <button onClick={() => { setSelectedSportForTonight(null); setShowSportPicker(false); setAvailability.mutate('YES') }} style={{ width: '100%', padding: '12px 0', borderRadius: 12, border: '1px solid var(--border-2)', background: 'transparent', color: 'var(--text-2)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
              Any sport (surprise me)
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
