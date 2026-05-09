import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'
import SportsSetupPage from './pages/SportsSetupPage'
import ProfileSetupPage from './pages/ProfileSetupPage'
import DashboardPage from './pages/DashboardPage'
import MatchDetailPage from './pages/MatchDetailPage'
import ChatPage from './pages/ChatPage'
import EventPage from './pages/EventPage'
import VenuesPage from './pages/VenuesPage'
import ExplorePage from './pages/ExplorePage'
import CreateEventPage from './pages/CreateEventPage'
import ProfilePage from './pages/ProfilePage'
import NotificationsPage from './pages/NotificationsPage'
import { useAuthStore } from './store/authStore'
import { socket } from './lib/socket'
import { useQueryClient } from '@tanstack/react-query'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/auth" replace />
}

interface MatchFoundPayload {
  match: { id: string; sport?: { name: string } }
  members: { id: string; name: string }[]
}

function GlobalSocketProvider() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  const accessToken = useAuthStore(s => s.accessToken)
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [matchPopup, setMatchPopup] = useState<MatchFoundPayload | null>(null)

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return

    socket.auth = { token: accessToken }
    socket.connect()

    socket.on('match_found', (payload: MatchFoundPayload) => {
      setMatchPopup(payload)
      qc.invalidateQueries({ queryKey: ['active-match'] })
      qc.invalidateQueries({ queryKey: ['notifications'] })
    })

    socket.on('match_confirmed', () => {
      qc.invalidateQueries({ queryKey: ['active-match'] })
    })

    socket.on('captain_assigned', () => {
      qc.invalidateQueries({ queryKey: ['active-match'] })
    })

    return () => {
      socket.off('match_found')
      socket.off('match_confirmed')
      socket.off('captain_assigned')
      socket.disconnect()
    }
  }, [isAuthenticated, accessToken])

  if (!matchPopup) return null

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}>
      <div style={{ width: 420, padding: 36, borderRadius: 28, background: 'var(--bg-1)', border: '1px solid rgba(181,255,71,0.4)', boxShadow: '0 0 0 1px rgba(181,255,71,0.15), 0 32px 80px rgba(0,0,0,0.6)', textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', top: -1, left: -1, right: -1, height: 4, borderRadius: '28px 28px 0 0', background: 'var(--lime)' }} />
        <div style={{ fontSize: 64, marginBottom: 12 }}>🏅</div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 999, background: 'var(--lime-soft)', border: '1px solid rgba(181,255,71,0.4)', color: 'var(--lime)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
          ⚡ Match Found!
        </div>
        <h2 className="disp" style={{ fontSize: 34, marginBottom: 8 }}>
          You're in a <span style={{ color: 'var(--lime)' }}>{matchPopup.match.sport?.name || 'Sport'}</span> match!
        </h2>
        <p style={{ color: 'var(--text-2)', fontSize: 14, marginBottom: 8 }}>
          {matchPopup.members.length} players have been matched with you.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 28, flexWrap: 'wrap' }}>
          {matchPopup.members.slice(0, 6).map(m => (
            <span key={m.id} style={{ padding: '4px 10px', borderRadius: 999, background: 'var(--bg-2)', border: '1px solid var(--border-1)', fontSize: 12, color: 'var(--text-2)', fontWeight: 600 }}>{m.name}</span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => { setMatchPopup(null); navigate(`/app/match/${matchPopup.match.id}`) }} style={{ flex: 1, padding: '14px 0', borderRadius: 14, background: 'var(--lime)', color: '#0c1208', fontWeight: 700, fontSize: 15, cursor: 'pointer', border: 'none' }}>
            View Match →
          </button>
          <button onClick={() => setMatchPopup(null)} style={{ padding: '14px 18px', borderRadius: 14, background: 'transparent', border: '1px solid var(--border-2)', color: 'var(--text-2)', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
            Later
          </button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <>
      <GlobalSocketProvider />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/onboarding/sports" element={<SportsSetupPage />} />
        <Route path="/onboarding/profile" element={<ProfileSetupPage />} />
        <Route path="/app" element={<RequireAuth><DashboardPage /></RequireAuth>} />
        <Route path="/app/match/:id" element={<RequireAuth><MatchDetailPage /></RequireAuth>} />
        <Route path="/app/chat" element={<RequireAuth><ChatPage /></RequireAuth>} />
        <Route path="/app/event/:id" element={<RequireAuth><EventPage /></RequireAuth>} />
        <Route path="/app/venues/:matchId" element={<RequireAuth><VenuesPage /></RequireAuth>} />
        <Route path="/app/explore" element={<RequireAuth><ExplorePage /></RequireAuth>} />
        <Route path="/app/create" element={<RequireAuth><CreateEventPage /></RequireAuth>} />
        <Route path="/app/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="/app/notifications" element={<RequireAuth><NotificationsPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
