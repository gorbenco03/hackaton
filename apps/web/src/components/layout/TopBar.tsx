import { useNavigate } from 'react-router-dom'
import { Avatar } from '../ui/Avatar'
import { Icons } from '../ui/Icons'
import { useAuthStore } from '../../store/authStore'

export function TopBar({ greeting, sub }: { greeting?: string; sub?: string }) {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const name = user?.name?.split(' ')[0] || 'there'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 32px', borderBottom: '1px solid var(--border-1)' }}>
      <div style={{ flex: 1 }}>
        <div className="disp" style={{ fontSize: 28 }}>{greeting || `Hey, ${name}`}</div>
        <div style={{ color: 'var(--text-2)', fontSize: 14, marginTop: 2 }}>{sub || "Let's find your game today."}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 12, background: 'var(--bg-1)', border: '1px solid var(--border-1)', minWidth: 280, color: 'var(--text-3)', fontSize: 13 }}>
        <span>{Icons.search}</span>
        <span style={{ flex: 1 }}>Search players, venues, events...</span>
        <span className="mono" style={{ padding: '2px 6px', borderRadius: 4, background: 'var(--bg-2)', fontSize: 10, color: 'var(--text-2)' }}>K</span>
      </div>
      <button onClick={() => navigate('/app/notifications')} style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--bg-1)', border: '1px solid var(--border-1)', color: 'var(--text-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        {Icons.bell}
        <span style={{ position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, background: 'var(--lime)', boxShadow: '0 0 8px var(--lime)' }} />
      </button>
      <Avatar name={user?.name?.slice(0,2) || 'U'} size={40} />
    </div>
  )
}
