import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from '../components/layout/Sidebar'
import { TopBar } from '../components/layout/TopBar'
import { Icons } from '../components/ui/Icons'
import { api } from '../lib/api'

type NotifType = 'MATCH_FOUND' | 'MATCH_CONFIRMED' | 'CAPTAIN_ASSIGNED' | 'EVENT_CONFIRMED' | 'SHOW_UP_TODAY' | 'POLL_CREATED' | 'ACHIEVEMENT_UNLOCKED'

interface Notification {
  id: string
  type: NotifType
  title: string
  body: string
  isRead: boolean
  createdAt: string
  data?: { matchId?: string; eventId?: string }
}

const MOCK_NOTIFS: Notification[] = [
  { id: '1', type: 'MATCH_FOUND', title: 'Match found!', body: 'You\'ve been matched for Basketball tonight at 19:00. 8 players confirmed.', isRead: false, createdAt: new Date(Date.now() - 4 * 60000).toISOString(), data: { matchId: '1' } },
  { id: '2', type: 'CAPTAIN_ASSIGNED', title: 'You\'re the captain!', body: 'You\'ve been selected as captain for the Football match on Friday. Pick a venue.', isRead: false, createdAt: new Date(Date.now() - 18 * 60000).toISOString(), data: { matchId: '2' } },
  { id: '3', type: 'EVENT_CONFIRMED', title: 'Event confirmed', body: 'Tennis doubles at Herastrau Court 4 — Tomorrow 09:00. All spots filled!', isRead: false, createdAt: new Date(Date.now() - 45 * 60000).toISOString(), data: { eventId: '2' } },
  { id: '4', type: 'SHOW_UP_TODAY', title: 'Show up today?', body: '27 players in your area are active tonight. Tap to join a match.', isRead: true, createdAt: new Date(Date.now() - 2 * 3600000).toISOString() },
  { id: '5', type: 'POLL_CREATED', title: 'New venue poll', body: 'Captain Maya created a venue poll for Basketball. Vote before 17:00.', isRead: true, createdAt: new Date(Date.now() - 5 * 3600000).toISOString(), data: { matchId: '1' } },
  { id: '6', type: 'ACHIEVEMENT_UNLOCKED', title: 'Achievement unlocked!', body: 'You earned "7-Day Streak" — active 7 days in a row. +200 pts.', isRead: true, createdAt: new Date(Date.now() - 24 * 3600000).toISOString() },
]

const NOTIF_CONFIG: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  MATCH_FOUND:          { icon: Icons.spark,    color: 'var(--lime)',   bg: 'var(--lime-soft)' },
  MATCH_CONFIRMED:      { icon: Icons.check,    color: 'var(--success)', bg: 'rgba(74,222,128,0.12)' },
  CAPTAIN_ASSIGNED:     { icon: Icons.crown,    color: 'var(--gold)',   bg: 'var(--gold-soft)' },
  EVENT_CONFIRMED:      { icon: Icons.check,    color: 'var(--success)', bg: 'rgba(74,222,128,0.12)' },
  SHOW_UP_TODAY:        { icon: Icons.flame,    color: 'var(--orange)', bg: 'var(--orange-soft)' },
  POLL_CREATED:         { icon: Icons.poll,     color: 'var(--blue)',   bg: 'var(--blue-soft)' },
  ACHIEVEMENT_UNLOCKED: { icon: Icons.trophy,   color: 'var(--orange)', bg: 'var(--orange-soft)' },
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export default function NotificationsPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()

  const { data: notifs } = useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: () => api.get('/api/notifications').then(r => r.data).catch(() => MOCK_NOTIFS),
    initialData: MOCK_NOTIFS,
  })

  const markAllRead = useMutation({
    mutationFn: () => api.post('/api/notifications/mark-all-read').catch(() => {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const unreadCount = notifs?.filter(n => !n.isRead).length || 0

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <TopBar greeting="Notifications" sub="Stay in the loop" />
        <div style={{ flex: 1, overflow: 'auto', padding: '28px 36px' }} className="no-scroll">
          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <h2 className="disp" style={{ fontSize: 26 }}>All notifications</h2>
              {unreadCount > 0 && (
                <span style={{ padding: '3px 10px', borderRadius: 999, background: 'var(--lime)', color: '#0c1208', fontSize: 12, fontWeight: 700 }}>{unreadCount} new</span>
              )}
            </div>
            {unreadCount > 0 && (
              <button onClick={() => markAllRead.mutate()} style={{ padding: '8px 16px', borderRadius: 10, border: '1px solid var(--border-2)', background: 'transparent', color: 'var(--text-2)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                Mark all read
              </button>
            )}
          </div>

          {/* Notification list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 720 }}>
            {notifs?.map((n) => {
              const cfg = NOTIF_CONFIG[n.type] || NOTIF_CONFIG['MATCH_FOUND']
              return (
                <div
                  key={n.id}
                  onClick={() => {
                    if (n.data?.matchId) navigate(`/app/match/${n.data.matchId}`)
                    else if (n.data?.eventId) navigate(`/app/event/${n.data.eventId}`)
                  }}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: '16px 18px', borderRadius: 16, background: n.isRead ? 'transparent' : 'var(--bg-1)', border: `1px solid ${n.isRead ? 'var(--border-1)' : 'var(--border-2)'}`, cursor: n.data ? 'pointer' : 'default', position: 'relative' }}
                >
                  {!n.isRead && (
                    <div style={{ position: 'absolute', top: 18, right: 18, width: 8, height: 8, borderRadius: 4, background: 'var(--lime)', boxShadow: '0 0 8px var(--lime)' }} />
                  )}
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: cfg.color, flexShrink: 0 }}>
                    {cfg.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{n.title}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-3)', flexShrink: 0 }}>{timeAgo(n.createdAt)}</span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 }}>{n.body}</p>
                    {n.data && (
                      <div style={{ marginTop: 8 }}>
                        <span style={{ fontSize: 12, color: 'var(--lime)', fontWeight: 600 }}>View details →</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
