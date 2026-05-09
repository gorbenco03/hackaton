import { useNavigate } from 'react-router-dom'
import { useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Sidebar } from '../components/layout/Sidebar'
import { Avatar } from '../components/ui/Avatar'
import { Icons } from '../components/ui/Icons'
import { useAuthStore } from '../store/authStore'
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

const SKILL_LABEL: Record<string, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
}

interface UserSport {
  sport: { name: string; icon: string }
  skillLevel: string
}

interface Stats {
  matchesPlayed: number
  currentStreak: number
  achievements: { achievement: { title: string; description: string; icon: string }; unlockedAt: string }[]
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const setUser = useAuthStore(s => s.setUser)
  const { logout } = useAuthStore()
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)

  const { data: sports = [] } = useQuery<UserSport[]>({
    queryKey: ['my-sports'],
    queryFn: () => api.get('/api/users/me/sports').then(r => r.data),
  })

  const { data: stats } = useQuery<Stats>({
    queryKey: ['my-stats'],
    queryFn: () => api.get('/api/users/me/stats').then(r => r.data),
    retry: false,
  })

  const { data: matchHistory = [] } = useQuery<any[]>({
    queryKey: ['my-matches'],
    queryFn: () => api.get('/api/users/me/matches').then(r => r.data),
    retry: false,
  })

  const uploadAvatar = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.append('avatar', file)
      return api.post('/api/users/me/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
    },
    onSuccess: (data) => {
      setUser({ ...user!, avatarUrl: data.avatarUrl })
      qc.invalidateQueries({ queryKey: ['my-profile'] })
    },
  })

  const handleLogout = async () => {
    try { await logout() } catch {}
    navigate('/')
  }

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'auto' }} className="no-scroll">
        {/* Banner */}
        <div style={{ height: 220, position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #1a1d2e 0%, #0c1028 50%, #0f1014 100%)', flexShrink: 0 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 70% 40%, rgba(181,255,71,0.15) 0%, transparent 60%)' }} />
          <div className="stripe-bg" style={{ position: 'absolute', inset: 0, opacity: 0.6 }} />
          <div style={{ position: 'absolute', top: 20, right: 24, display: 'flex', gap: 8 }}>
            <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid var(--border-2)', color: 'var(--text-1)', fontSize: 13, fontWeight: 600 }}>{Icons.edit} Edit profile</button>
            <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid var(--border-2)', color: 'var(--text-1)', fontSize: 13, fontWeight: 600 }}>{Icons.send} Share</button>
            <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, background: 'rgba(255,110,110,0.1)', border: '1px solid rgba(255,110,110,0.3)', color: 'var(--danger)', fontSize: 13, fontWeight: 600 }}>{Icons.logout} Logout</button>
          </div>
        </div>

        {/* Profile info below banner */}
        <div style={{ padding: '0 36px', marginTop: -70, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, marginBottom: 20 }}>
            <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => fileRef.current?.click()} title="Click to change avatar">
              <Avatar name={user?.name?.slice(0,2) || 'US'} size={140} ring avatarUrl={user?.avatarUrl} />
              <div style={{ position: 'absolute', bottom: 6, right: 6, width: 28, height: 28, borderRadius: 8, background: 'var(--lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0c1208', boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>{Icons.edit}</div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) uploadAvatar.mutate(f) }} />
            </div>
            <div style={{ paddingBottom: 12 }}>
              <h1 className="disp" style={{ fontSize: 40, marginBottom: 4 }}>{user?.name || 'Your Name'}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: 'var(--text-2)', fontSize: 13 }}>
                <span style={{ color: 'var(--text-3)' }}>@{user?.username || 'username'}</span>
                {user?.city && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{Icons.pin} {user.city}</span>}
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 32 }}>
            {[
              [String(stats?.matchesPlayed ?? '0'), 'Matches'],
              ['4.9', 'Rating'],
              [String(stats?.currentStreak ?? '0'), 'Streak'],
            ].map(([n, l]) => (
              <div key={l} style={{ padding: '14px 22px', borderRadius: 14, background: 'var(--bg-1)', border: '1px solid var(--border-1)', textAlign: 'center', minWidth: 90 }}>
                <div className="disp" style={{ fontSize: 28, color: 'var(--lime)' }}>{n}</div>
                <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>

          {/* Two-col grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24, paddingBottom: 40 }}>
            {/* Left */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* About */}
              <div style={{ padding: 22, borderRadius: 18, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
                <h3 className="disp" style={{ fontSize: 18, marginBottom: 10 }}>About</h3>
                <p style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.6 }}>
                  {user?.bio || 'No bio yet. Add one in your profile settings!'}
                </p>
              </div>

              {/* Sports */}
              <div style={{ padding: 22, borderRadius: 18, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
                <h3 className="disp" style={{ fontSize: 18, marginBottom: 14 }}>Sports</h3>
                {sports.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {sports.map((s, i) => {
                      const meta = SPORT_META[s.sport.icon] || { emoji: '🏅', color: 'var(--lime)' }
                      return (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 12, background: 'var(--bg-2)', border: '1px solid var(--border-1)' }}>
                          <div style={{ width: 38, height: 38, borderRadius: 10, background: `${meta.color}1A`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{meta.emoji}</div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{s.sport.name}</div>
                            <div style={{ fontSize: 11, color: meta.color, fontWeight: 600 }}>{SKILL_LABEL[s.skillLevel] || s.skillLevel}</div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div style={{ color: 'var(--text-3)', fontSize: 14, textAlign: 'center', padding: 20 }}>
                    No sports selected yet.
                  </div>
                )}
              </div>

              {/* Recent matches */}
              <div style={{ padding: 22, borderRadius: 18, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
                <h3 className="disp" style={{ fontSize: 18, marginBottom: 14 }}>Recent matches</h3>
                {matchHistory.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {matchHistory.slice(0, 5).map((m: any) => {
                      const meta = SPORT_META[m.sport?.icon] || { emoji: '🏅', color: 'var(--lime)' }
                      return (
                        <div key={m.id} onClick={() => navigate(`/app/match/${m.id}`)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 12, background: 'var(--bg-2)', border: '1px solid var(--border-1)', cursor: 'pointer' }}>
                          <div style={{ width: 38, height: 38, borderRadius: 10, background: `${meta.color}1A`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{meta.emoji}</div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{m.sport?.name || 'Match'}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{m.members?.length || 0} players · {m.status}</div>
                          </div>
                          <span style={{ fontSize: 11, color: 'var(--lime)', fontWeight: 600 }}>→</span>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div style={{ color: 'var(--text-3)', fontSize: 14, textAlign: 'center', padding: 20 }}>
                    No matches yet. Join your first game!
                  </div>
                )}
              </div>
            </div>

            {/* Right: achievements */}
            <div>
              <div style={{ padding: 22, borderRadius: 18, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
                <h3 className="disp" style={{ fontSize: 18, marginBottom: 14 }}>Achievements</h3>
                {stats?.achievements && stats.achievements.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {stats.achievements.map((a, i) => (
                      <div key={i} style={{ padding: '14px 14px', borderRadius: 14, background: 'var(--bg-2)', border: '1px solid rgba(181,255,71,0.2)' }}>
                        <div style={{ fontSize: 28, marginBottom: 6 }}>🏆</div>
                        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 2 }}>{a.achievement.title}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-3)', lineHeight: 1.4 }}>{a.achievement.description}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ color: 'var(--text-3)', fontSize: 14, textAlign: 'center', padding: 20 }}>
                    Complete matches to unlock achievements!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
