import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Sidebar } from '../components/layout/Sidebar'
import { Avatar } from '../components/ui/Avatar'
import { Icons } from '../components/ui/Icons'
import { api } from '../lib/api'

const LINEUP = [
  { name: 'Maya Adams', initials: 'MA', role: 'Captain' },
  { name: 'Ion Popescu', initials: 'IP', role: 'Player' },
  { name: 'Sara Olsen', initials: 'SO', role: 'Player' },
  { name: 'Kofi Lartey', initials: 'KL', role: 'Player' },
  { name: 'Nina Novak', initials: 'NN', role: 'Player' },
]

export default function EventPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: event } = useQuery({
    queryKey: ['event', id],
    queryFn: () => api.get(`/api/events/${id}`).then(r => r.data),
    retry: false,
  })

  const sportEmoji = '⚽'
  const sportName = event?.sport?.name || 'Football'
  const eventTitle = event?.title || '5-a-side · Sector 3'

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
              <button onClick={() => navigate('/app')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid var(--border-2)', color: 'var(--text-1)', fontSize: 13, fontWeight: 600 }}>← Back</button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid var(--border-2)', color: 'var(--text-1)', fontSize: 13, fontWeight: 600 }}>{Icons.edit} Edit</button>
                <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid var(--border-2)', color: 'var(--text-1)', fontSize: 13, fontWeight: 600 }}>{Icons.send} Share</button>
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(110,168,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>{sportEmoji}</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <h1 className="disp" style={{ fontSize: 36 }}>{eventTitle}</h1>
                    <span style={{ padding: '4px 12px', borderRadius: 999, background: 'var(--lime-soft)', color: 'var(--lime)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', border: '1px solid rgba(181,255,71,0.3)' }}>Confirmed</span>
                  </div>
                  <div style={{ display: 'flex', gap: 18, fontSize: 13, color: 'var(--text-2)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{Icons.calendar} Tonight 19:00</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{Icons.pin} Sector 3, Bucharest</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{Icons.user} {LINEUP.length}/10</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: '28px 36px', display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24 }}>
          {/* Left: map */}
          <div>
            <h3 className="disp" style={{ fontSize: 20, marginBottom: 14 }}>Location</h3>
            <div style={{ borderRadius: 20, overflow: 'hidden', background: 'var(--bg-1)', border: '1px solid var(--border-1)', position: 'relative', height: 320 }}>
              {/* SVG street map */}
              <svg width="100%" height="100%" viewBox="0 0 600 320" style={{ position: 'absolute', inset: 0 }}>
                <rect width="600" height="320" fill="#161821"/>
                {/* Streets */}
                <rect x="0" y="100" width="600" height="14" fill="#1D2030"/>
                <rect x="0" y="200" width="600" height="10" fill="#1D2030"/>
                <rect x="100" y="0" width="12" height="320" fill="#1D2030"/>
                <rect x="300" y="0" width="14" height="320" fill="#1D2030"/>
                <rect x="480" y="0" width="10" height="320" fill="#1D2030"/>
                {/* Blocks */}
                <rect x="115" y="30" width="170" height="60" rx="4" fill="#1a1d2a"/>
                <rect x="115" y="115" width="80" height="75" rx="4" fill="#1a1d2a"/>
                <rect x="205" y="115" width="80" height="75" rx="4" fill="#1a1d2a"/>
                <rect x="315" y="30" width="155" height="60" rx="4" fill="#1a1d2a"/>
                <rect x="315" y="115" width="155" height="75" rx="4" fill="#1a1d2a"/>
                <rect x="115" y="215" width="80" height="80" rx="4" fill="#1a1d2a"/>
                <rect x="205" y="215" width="80" height="80" rx="4" fill="#1a1d2a"/>
                <rect x="315" y="215" width="155" height="80" rx="4" fill="#1a1d2a"/>
                {/* Park */}
                <rect x="495" y="30" width="90" height="60" rx="4" fill="rgba(181,255,71,0.06)" stroke="rgba(181,255,71,0.15)" strokeWidth="1"/>
                <text x="540" y="65" textAnchor="middle" fill="rgba(181,255,71,0.4)" fontSize="10">PARK</text>
                {/* Venue pin */}
                <circle cx="300" cy="160" r="18" fill="rgba(181,255,71,0.15)" stroke="var(--lime)" strokeWidth="1.5"/>
                <text x="300" y="166" textAnchor="middle" fill="var(--lime)" fontSize="16">⚽</text>
                {/* YOU */}
                <circle cx="160" cy="145" r="8" fill="var(--blue)" opacity="0.9"/>
                <circle cx="160" cy="145" r="14" fill="rgba(110,168,255,0.2)" stroke="var(--blue)" strokeWidth="1"/>
                <text x="160" y="175" textAnchor="middle" fill="var(--blue)" fontSize="9" fontWeight="bold">YOU</text>
              </svg>
              {/* Venue label */}
              <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', padding: '8px 16px', borderRadius: 999, background: 'var(--bg-0)', border: '1px solid var(--border-glow)', color: 'var(--lime)', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 4px 16px rgba(0,0,0,0.4)' }}>
                Arena Sportiva Titan · 1.2km
              </div>
            </div>
          </div>

          {/* Right panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Weather */}
            <div style={{ padding: 18, borderRadius: 16, background: 'var(--bg-1)', border: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ fontSize: 36 }}>⛅</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>22°C · Partly cloudy</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>Tonight · Perfect for outdoor football</div>
              </div>
            </div>

            {/* Lineup */}
            <div style={{ padding: 18, borderRadius: 16, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <h3 className="disp" style={{ fontSize: 18 }}>Lineup</h3>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{LINEUP.length}/10 confirmed</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {LINEUP.map((p, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={p.initials} size={34} ring={p.role === 'Captain'} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: p.role === 'Captain' ? 'var(--gold)' : 'var(--text-3)' }}>{p.role}</div>
                    </div>
                    <div style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--lime)' }} />
                  </div>
                ))}
              </div>
            </div>

            {/* Reminder */}
            <div style={{ padding: 18, borderRadius: 16, background: 'var(--bg-1)', border: '1px solid var(--border-1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--orange)', fontWeight: 700, fontSize: 13, marginBottom: 10 }}>{Icons.bell} Set reminder</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {['1h before', '2h before', '1 day'].map(r => (
                  <button key={r} style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: '1px solid var(--border-2)', background: 'transparent', color: 'var(--text-2)', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>{r}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
