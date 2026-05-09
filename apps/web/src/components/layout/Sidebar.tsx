import { useNavigate, useLocation } from 'react-router-dom'
import { Logo } from '../ui/Logo'
import { Avatar } from '../ui/Avatar'
import { Icons } from '../ui/Icons'
import { useAuthStore } from '../../store/authStore'

const items = [
  { id: 'home',    label: 'Home',     icon: Icons.home,     path: '/app' },
  { id: 'explore', label: 'Explore',  icon: Icons.compass,  path: '/app/explore' },
  { id: 'chat',    label: 'Chats',    icon: Icons.chat,     path: '/app/chat', badge: 3 },
  { id: 'events',  label: 'Events',   icon: Icons.calendar, path: '/app/create' },
  { id: 'profile', label: 'Profile',  icon: Icons.user,     path: '/app/profile' },
  { id: 'notifs',  label: 'Alerts',   icon: Icons.bell,     path: '/app/notifications' },
]

export function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore(s => s.user)
  const active = location.pathname

  return (
    <aside style={{ width: 240, flexShrink: 0, background: 'var(--bg-0)', borderRight: '1px solid var(--border-1)', padding: '24px 14px', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ padding: '4px 8px 18px' }}><Logo size={18} /></div>
      <button onClick={() => navigate('/app/create')} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '12px 14px', borderRadius: 12, background: 'var(--lime)', color: '#0c1208', fontWeight: 600, fontSize: 14, marginBottom: 8, boxShadow: '0 6px 24px rgba(181,255,71,0.18)' }}>
        {Icons.plus}<span>New event</span>
      </button>
      <div style={{ height: 8 }} />
      {items.map(it => {
        const isActive = active === it.path || (it.path !== '/app' && active.startsWith(it.path))
        return (
          <div key={it.id} onClick={() => navigate(it.path)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 10, background: isActive ? 'var(--bg-2)' : 'transparent', color: isActive ? 'var(--text-1)' : 'var(--text-2)', fontWeight: isActive ? 600 : 500, fontSize: 14, cursor: 'pointer', position: 'relative' }}>
            <span style={{ color: isActive ? 'var(--lime)' : 'var(--text-3)' }}>{it.icon}</span>
            <span style={{ flex: 1 }}>{it.label}</span>
            {it.badge && <span style={{ padding: '2px 7px', borderRadius: 999, fontSize: 10, background: 'var(--lime)', color: '#0c1208', fontWeight: 700 }}>{it.badge}</span>}
            {isActive && <div style={{ position: 'absolute', left: -14, top: 8, bottom: 8, width: 3, borderRadius: 3, background: 'var(--lime)' }} />}
          </div>
        )
      })}
      <div style={{ flex: 1 }} />
      <div style={{ padding: 12, borderRadius: 14, background: 'var(--bg-1)', border: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Avatar name={user?.name?.slice(0,2) || 'U'} size={36} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{user?.name || 'User'}</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{user?.city || 'Unknown'}</div>
        </div>
        <span style={{ color: 'var(--text-3)' }}>{Icons.settings}</span>
      </div>
    </aside>
  )
}
