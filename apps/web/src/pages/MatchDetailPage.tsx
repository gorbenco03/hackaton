import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Sidebar } from '../components/layout/Sidebar'
import { Avatar } from '../components/ui/Avatar'
import { Icons } from '../components/ui/Icons'
import { api } from '../lib/api'
import { useAuthStore } from '../store/authStore'

function downloadIcs(title: string, venue: string) {
  const start = new Date(Date.now() + 3 * 60 * 60 * 1000)
  const end = new Date(start.getTime() + 90 * 60000)
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ShowUp2Move//EN', 'BEGIN:VEVENT',
    `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`, `SUMMARY:${title}`,
    `LOCATION:${venue}`, 'DESCRIPTION:Organized via ShowUp2Move', 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const blob = new Blob([ics], { type: 'text/calendar' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
  a.download = 'showup-match.ics'; a.click()
}

const SKILL_COLOR: Record<string, string> = {
  ADVANCED: 'var(--lime)',
  INTERMEDIATE: 'var(--blue)',
  BEGINNER: 'var(--text-3)',
}

const SPORT_EMOJI: Record<string, string> = {
  football: '⚽', basketball: '🏀', tennis: '🎾', volleyball: '🏐',
  running: '🏃', cycling: '🚴', swimming: '🏊', badminton: '🏸',
  'table-tennis': '🏓', rugby: '🏉',
}

export default function MatchDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const user = useAuthStore(s => s.user)

  const { data: match } = useQuery({
    queryKey: ['match', id],
    queryFn: () => api.get(`/api/matches/${id}`).then(r => r.data),
    retry: false,
  })

  const { data: members = [] } = useQuery<any[]>({
    queryKey: ['match-members', id],
    queryFn: () => api.get(`/api/groups/${id}/members`).then(r => r.data),
    retry: false,
  })

  const confirm = useMutation({
    mutationFn: () => api.post(`/api/matches/${id}/confirm`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['match', id] }),
  })

  const decline = useMutation({
    mutationFn: () => api.post(`/api/matches/${id}/decline`),
    onSuccess: () => navigate('/app'),
  })

  const myMember = members.find((m: any) => m.userId === user?.id)
  const isConfirmed = myMember?.confirmStatus === 'CONFIRMED'
  const isDeclined = myMember?.confirmStatus === 'DECLINED'
  const isCaptain = myMember?.role === 'CAPTAIN'

  const sportIcon = match?.sport?.icon || 'basketball'
  const sportEmoji = SPORT_EMOJI[sportIcon] || '🏅'
  const sportName = match?.sport?.name || 'Match'

  const captain = members.find((m: any) => m.role === 'CAPTAIN')
  const captainName = captain?.user?.name || 'TBD'
  const captainInitials = captainName.split(' ').map((n: string) => n[0]).join('').slice(0, 2)

  const [coords] = useState<{ lat: number; lng: number }>({ lat: 44.4268, lng: 26.1025 })
  const { data: weather } = useQuery({
    queryKey: ['weather', coords.lat, coords.lng],
    queryFn: () => api.get(`/api/weather?lat=${coords.lat}&lng=${coords.lng}`).then(r => r.data),
    retry: false,
    staleTime: 1000 * 60 * 30,
  })

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'auto' }} className="no-scroll">
        {/* Header */}
        <div style={{ padding: '28px 36px', borderBottom: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', gap: 20 }}>
          <button onClick={() => navigate('/app')} style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--bg-1)', border: '1px solid var(--border-1)', color: 'var(--text-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(255,138,76,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>{sportEmoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <h1 className="disp" style={{ fontSize: 32 }}>{sportName}</h1>
              <span style={{ padding: '4px 12px', borderRadius: 999, background: 'var(--blue-soft)', color: 'var(--blue)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', border: '1px solid rgba(110,168,255,0.3)' }}>{match?.status || 'Forming'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: 'var(--text-2)', fontSize: 13 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{Icons.user} {members.length}/{match?.maxPlayers || 10} players</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {isCaptain && (
              <button onClick={() => navigate(`/app/venues/${id}`)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, background: 'rgba(255,203,71,0.12)', color: 'var(--gold)', border: '1px solid rgba(255,203,71,0.3)', fontWeight: 600, fontSize: 13 }}>
                {Icons.pin} Choose venue
              </button>
            )}
            <button onClick={() => downloadIcs(`${sportName} Match`, 'TBD')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, background: 'var(--bg-2)', color: 'var(--text-2)', border: '1px solid var(--border-2)', fontWeight: 600, fontSize: 13 }}>
              {Icons.calendar} Calendar
            </button>
            <button onClick={() => navigate('/app/chat')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, background: 'var(--blue-soft)', color: 'var(--blue)', border: '1px solid rgba(110,168,255,0.3)', fontWeight: 600, fontSize: 13 }}>
              {Icons.chat} Open chat
            </button>
            {!isConfirmed && !isDeclined && (
              <button onClick={() => confirm.mutate()} disabled={confirm.isPending} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, background: 'var(--lime)', color: '#0c1208', fontWeight: 600, fontSize: 13 }}>
                {Icons.check} {confirm.isPending ? 'Confirming...' : 'Confirm'}
              </button>
            )}
            {isConfirmed && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, background: 'var(--lime-soft)', color: 'var(--lime)', fontWeight: 600, fontSize: 13 }}>
                {Icons.check} Confirmed
              </span>
            )}
            {!isDeclined && (
              <button onClick={() => decline.mutate()} disabled={decline.isPending} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, background: 'transparent', color: 'var(--danger)', border: '1px solid rgba(255,110,110,0.3)', fontWeight: 600, fontSize: 13 }}>
                {decline.isPending ? 'Leaving...' : 'Decline'}
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, padding: '32px 36px', display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24 }}>
          {/* Members list */}
          <div>
            <h3 className="disp" style={{ fontSize: 20, marginBottom: 14 }}>Players ({members.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {members.map((m: any) => (
                <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 14, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
                  <Avatar name={m.user?.name?.slice(0,2) || 'U'} size={40} ring={m.role === 'CAPTAIN'} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{m.user?.name}</span>
                      {m.role === 'CAPTAIN' && <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--gold)', fontSize: 11, fontWeight: 700 }}>{Icons.crown} Captain</span>}
                      {m.userId === user?.id && <span style={{ fontSize: 10, color: 'var(--lime)', fontWeight: 700 }}>(you)</span>}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)' }}>@{m.user?.username}</div>
                  </div>
                  <div style={{ padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 600, background: m.confirmStatus === 'CONFIRMED' ? 'var(--lime-soft)' : 'var(--orange-soft)', color: m.confirmStatus === 'CONFIRMED' ? 'var(--lime)' : 'var(--orange)', border: `1px solid ${m.confirmStatus === 'CONFIRMED' ? 'rgba(181,255,71,0.3)' : 'rgba(255,138,76,0.3)'}` }}>
                    {m.confirmStatus === 'CONFIRMED' ? 'Confirmed' : 'Pending'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Captain card */}
            {captain && (
              <div style={{ padding: 20, borderRadius: 18, background: 'var(--bg-1)', border: '1px solid rgba(255,203,71,0.2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, color: 'var(--gold)', fontWeight: 700, fontSize: 13 }}>{Icons.crown} Captain</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Avatar name={captainInitials} size={48} ring />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{captainName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Coordinates venue and timing</div>
                  </div>
                </div>
              </div>
            )}

            {/* Match info */}
            <div style={{ padding: 20, borderRadius: 18, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Match info</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: 'var(--text-2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{Icons.user} {members.length} / {match?.maxPlayers || 10} players</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 4, background: match?.status === 'CONFIRMED' ? 'var(--lime)' : 'var(--orange)', display: 'inline-block' }} />
                  Status: {match?.status || 'Forming'}
                </div>
              </div>
            </div>

            {/* Weather card */}
            <div style={{ padding: 20, borderRadius: 18, background: 'var(--bg-1)', border: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--blue-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--blue)', fontSize: 24 }}>⛅</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>
                  {weather ? `${Math.round(weather.temp)}°C · ${weather.description}` : '22°C · Partly cloudy'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
                  {weather ? `Humidity ${weather.humidity}% · Wind ${weather.windSpeed} m/s` : 'Good for outdoor sports'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
