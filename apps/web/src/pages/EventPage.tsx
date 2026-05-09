import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Sidebar } from '../components/layout/Sidebar'
import { Avatar } from '../components/ui/Avatar'
import { Icons } from '../components/ui/Icons'
import { api } from '../lib/api'
import { LeafletMap } from '../components/ui/LeafletMap'
import { useAuthStore } from '../store/authStore'

function downloadIcs(title: string, date: string, venue: string) {
  const start = new Date(date)
  const end = new Date(start.getTime() + 90 * 60000)
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ShowUp2Move//EN', 'BEGIN:VEVENT',
    `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`, `SUMMARY:${title}`,
    `LOCATION:${venue}`, 'DESCRIPTION:Organized via ShowUp2Move', 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const blob = new Blob([ics], { type: 'text/calendar' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
  a.download = 'showup-event.ics'; a.click()
}

const SPORT_EMOJI: Record<string, string> = {
  football: '⚽', basketball: '🏀', tennis: '🎾', volleyball: '🏐',
  running: '🏃', cycling: '🚴', swimming: '🏊', badminton: '🏸',
  'table-tennis': '🏓', rugby: '🏉',
}

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  PENDING:   { label: 'Open',      color: 'var(--blue)',   bg: 'var(--blue-soft)',        border: 'rgba(110,168,255,0.3)' },
  CONFIRMED: { label: 'Confirmed', color: 'var(--lime)',   bg: 'var(--lime-soft)',         border: 'rgba(181,255,71,0.3)'  },
  CANCELLED: { label: 'Cancelled', color: 'var(--danger)', bg: 'rgba(255,110,110,0.1)',   border: 'rgba(255,110,110,0.3)' },
  COMPLETED: { label: 'Completed', color: 'var(--text-3)', bg: 'var(--bg-2)',              border: 'var(--border-1)'       },
}

export default function EventPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [reminder, setReminder] = useState<string | null>(null)
  const [joinMsg, setJoinMsg] = useState<string | null>(null)
  const currentUser = useAuthStore(s => s.user)

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: () => api.get(`/api/events/${id}`).then(r => r.data),
    retry: false,
  })

  const joinMutation = useMutation({
    mutationFn: () => api.post(`/api/events/${id}/join`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['event', id] }); setJoinMsg('Joined!'); setTimeout(() => setJoinMsg(null), 2500) },
    onError: (e: any) => { setJoinMsg(e?.response?.data?.message || 'Could not join'); setTimeout(() => setJoinMsg(null), 2500) },
  })
  const leaveMutation = useMutation({
    mutationFn: () => api.post(`/api/events/${id}/leave`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['event', id] }); setJoinMsg('Left event'); setTimeout(() => setJoinMsg(null), 2500) },
  })

  const sportEmoji = SPORT_EMOJI[event?.sport?.icon] || '🏅'
  const sportName  = event?.sport?.name || 'Sport'
  const eventTitle = event?.title || sportName
  const venueName  = event?.venueName || 'Venue TBD'
  const status     = event?.status || 'PENDING'
  const statusCfg  = STATUS_CFG[status] || STATUS_CFG.PENDING
  // Combined participants: match members + standalone event participants
  const matchMembers = event?.match?.members || []
  const eventParticipants = event?.participants || []
  const members = matchMembers.length > 0 ? matchMembers : eventParticipants.map((p: any) => ({
    id: p.id, user: p.user, role: 'MEMBER', confirmStatus: 'CONFIRMED',
  }))
  const maxPlayers = event?.maxPlayers || 10
  const isHost = currentUser?.id === event?.createdBy?.id
  const hasJoined = eventParticipants.some((p: any) => p.userId === currentUser?.id)
  const isFull = event?.maxPlayers ? eventParticipants.length >= event.maxPlayers : false

  const { data: weather } = useQuery({
    queryKey: ['weather', 44.4268, 26.1025],
    queryFn: () => api.get('/api/weather?lat=44.4268&lng=26.1025').then(r => r.data),
    retry: false,
    staleTime: 1000 * 60 * 30,
  })

  const scheduledDate = event?.scheduledAt
    ? new Date(event.scheduledAt).toLocaleString([], {
        weekday: 'long', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : 'Date TBD'

  if (isLoading) return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: 14 }}>Loading event...</div>
    </div>
  )

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'auto' }} className="no-scroll">

        {/* Hero banner */}
        <div style={{ height: 240, position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #1a1d2e 0%, #0f1014 100%)', flexShrink: 0 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 30% 50%, rgba(110,168,255,0.2) 0%, transparent 60%)' }} />
          <div className="grid-bg" style={{ position: 'absolute', inset: 0, opacity: 0.4 }} />
          <div style={{ position: 'relative', height: '100%', padding: '28px 36px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid var(--border-2)', color: 'var(--text-1)', fontSize: 13, fontWeight: 600 }}>
                &larr; Back
              </button>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                {joinMsg && <span style={{ fontSize: 12, color: 'var(--lime)', fontWeight: 600, padding: '6px 12px', background: 'var(--lime-soft)', borderRadius: 8, border: '1px solid rgba(181,255,71,0.3)' }}>{joinMsg}</span>}
                {event?.match?.id && (
                  <button onClick={() => navigate(`/app/match/${event.match.id}`)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, background: 'rgba(181,255,71,0.12)', border: '1px solid rgba(181,255,71,0.3)', color: 'var(--lime)', fontSize: 13, fontWeight: 600 }}>
                    {Icons.spark} View Match
                  </button>
                )}
                {!isHost && event?.status !== 'CANCELLED' && (
                  hasJoined ? (
                    <button onClick={() => leaveMutation.mutate()} disabled={leaveMutation.isPending} style={{ padding: '8px 18px', borderRadius: 10, background: 'rgba(255,110,110,0.1)', border: '1px solid rgba(255,110,110,0.3)', color: 'var(--danger)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                      Leave
                    </button>
                  ) : (
                    <button onClick={() => joinMutation.mutate()} disabled={joinMutation.isPending || isFull} style={{ padding: '8px 22px', borderRadius: 10, background: isFull ? 'var(--bg-2)' : 'var(--lime)', border: 'none', color: isFull ? 'var(--text-3)' : '#0c1208', fontSize: 13, fontWeight: 700, cursor: isFull ? 'default' : 'pointer' }}>
                      {isFull ? 'Full' : joinMutation.isPending ? 'Joining...' : 'Join event'}
                    </button>
                  )
                )}
                {isHost && <span style={{ fontSize: 12, color: 'var(--text-3)', padding: '6px 12px', background: 'var(--bg-2)', borderRadius: 8, border: '1px solid var(--border-1)' }}>You are the host</span>}
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(110,168,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>{sportEmoji}</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <h1 className="disp" style={{ fontSize: 36 }}>{eventTitle}</h1>
                    <span style={{ padding: '4px 12px', borderRadius: 999, background: statusCfg.bg, color: statusCfg.color, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', border: `1px solid ${statusCfg.border}` }}>
                      {statusCfg.label}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 18, fontSize: 13, color: 'var(--text-2)', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{Icons.calendar} {scheduledDate}</span>
                    {venueName !== 'Venue TBD' && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{Icons.pin} {venueName}</span>
                    )}
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{Icons.user} {matchMembers.length > 0 ? matchMembers.length : eventParticipants.length}/{maxPlayers}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: '28px 36px', display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24 }}>

          {/* Left: real map + calendar */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 className="disp" style={{ fontSize: 20 }}>Location</h3>
              {event?.scheduledAt && (
                <button onClick={() => downloadIcs(eventTitle, event.scheduledAt, venueName)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 10, background: 'var(--bg-2)', border: '1px solid var(--border-2)', color: 'var(--text-2)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  {Icons.calendar} Add to calendar
                </button>
              )}
            </div>
            <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border-1)', height: 320, position: 'relative' }}>
              <LeafletMap
                center={[44.4268, 26.1025]}
                venues={[{ id: 'venue', name: venueName, lat: 44.4268, lng: 26.1025, emoji: sportEmoji }]}
                selectedId="venue"
                userLat={44.4180}
                userLng={26.0900}
              />
              <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', padding: '8px 16px', borderRadius: 999, background: 'var(--bg-0)', border: '1px solid var(--border-glow)', color: 'var(--lime)', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 4px 16px rgba(0,0,0,0.4)', zIndex: 1000 }}>
                {venueName}
              </div>
            </div>
          </div>

          {/* Right panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Weather */}
            <div style={{ padding: 18, borderRadius: 16, background: 'var(--bg-1)', border: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ fontSize: 36 }}>{weather ? (weather.icon?.startsWith('01') ? '☀️' : weather.icon?.startsWith('09') || weather.icon?.startsWith('10') ? '🌧️' : weather.icon?.startsWith('13') ? '🌨️' : '⛅') : '⛅'}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{weather ? `${Math.round(weather.temp)}°C · ${weather.description}` : '22°C · Partly cloudy'}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>Good conditions for {sportName.toLowerCase()}</div>
              </div>
            </div>

            {/* Lineup */}
            <div style={{ padding: 18, borderRadius: 16, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <h3 className="disp" style={{ fontSize: 18 }}>Lineup</h3>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{members.length}/{maxPlayers} players</span>
              </div>
              {members.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {members.map((m: any) => {
                    const name = m.user?.name || 'Player'
                    const initials = name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)
                    const isCaptain = m.role === 'CAPTAIN'
                    return (
                      <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Avatar name={initials} size={34} ring={isCaptain} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{name}</div>
                          <div style={{ fontSize: 11, color: isCaptain ? 'var(--gold)' : 'var(--text-3)' }}>
                            {isCaptain ? 'Captain' : 'Player'}
                          </div>
                        </div>
                        <div style={{ width: 8, height: 8, borderRadius: 4, background: m.confirmStatus === 'CONFIRMED' ? 'var(--lime)' : 'var(--orange)' }} />
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text-3)', textAlign: 'center', padding: 12 }}>
                  No members linked to this event yet.
                </div>
              )}
            </div>

            {/* Reminder */}
            <div style={{ padding: 18, borderRadius: 16, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--orange)', fontWeight: 700, fontSize: 13, marginBottom: 10 }}>
                {Icons.bell} Set reminder
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {['1h before', '2h before', '1 day'].map(r => (
                  <button key={r} onClick={() => setReminder(r)} style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: `1px solid ${reminder === r ? 'rgba(255,138,76,0.4)' : 'var(--border-2)'}`, background: reminder === r ? 'var(--orange-soft)' : 'transparent', color: reminder === r ? 'var(--orange)' : 'var(--text-2)', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                    {r}
                  </button>
                ))}
              </div>
              {reminder && (
                <div style={{ marginTop: 8, fontSize: 11, color: 'var(--lime)', textAlign: 'center' }}>
                  Reminder set: {reminder}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
