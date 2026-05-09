import { Routes, Route, Navigate } from 'react-router-dom'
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

function RequireAuth({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/auth" replace />
}

export default function App() {
  return (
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
  )
}
