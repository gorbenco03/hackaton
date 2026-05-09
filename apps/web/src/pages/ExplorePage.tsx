import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Sidebar } from '../components/layout/Sidebar'
import { TopBar } from '../components/layout/TopBar'
import { Avatar } from '../components/ui/Avatar'
import { Icons } from '../components/ui/Icons'
import { api } from '../lib/api'

const SPORTS_FILTERS = ['All', 'Football', 'Basketball', 'Tennis', 'Volleyball', 'Running', 'Cycling']
const TIMES = ['Any time', 'Today', 'Tomorrow', 'This week']
const DISTANCES = ['Any', '1km', '5km', '10km']

const SPORT_META: Record<string, { emoji: string; color: string }> = {
  football:      { emoji: '⚽', color: 'var(--sp-football)' },
  basketball:    { emoji: '🏀', color: 'var(--sp-basketball)' },
  tennis:        { emoji: '🎾', color: 'var(--sp-tennis)' },
  volleyball:    { emoji: '🏐', color: 'var(--sp-volleyball)' },
  running:       { emoji: '🏃', color: 'var(--sp-running)' },
  cycling:       { emoji: '🚴', color: 'var(--sp-cycling)' },
  swimming:      { emoji: '🏊', color: '#5BC0FF' },
  badminton:     { emoji: '🏸', color: 'var(--sp-badminton)' },
  'table-tennis':{ emoji: '🏓', color: '#5BC0FF' },
  rugby:         { emoji: '🏉', color: '#FF8A4C' },
}

const LEVEL_COLOR: Record<string, string> = {
  Advanced: 'var(--lime)',
  Intermediate: 'var(--blue)',
  Beginner: 'var(--text-3)',
}

// static map pins for visual (positions are decorative)
const STATIC_PINS = [
  { x: 280, y: 140 }, { x: 430, y: 90 }, { x: 150, y: 320 },
  { x: 360, y: 240 }, { x: 420, y: 180 }, { x: 200, y: 190 },
]

export default function ExplorePage() {
  const navigate = useNavigate()
  const [sportFilter, setSportFilter] = useState('All')
  const [timeFilter, setTimeFilter] = useState('Any time')
  const [distFilter, setDistFilter] = useState('Any')
  const [hoveredPin, setHoveredPin] = useState<string | null>(null)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      pos => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setCoords({ lat: 44.4268, lng: 26.1025 }),
    ) ?? setCoords({ lat: 44.4268, lng: 26.1025 })
  }, [])

  const radiusKm = distFilter === '1km' ? 1 : distFilter === '5km' ? 5 : distFilter === '10km' ? 10 : 50

  const { data: apiEvents = [] } = useQuery<any[]>({
    queryKey: ['explore-events', coords?.lat, coords?.lng, radiusKm],
    queryFn: () => api.get(`/api/events/nearby?lat=${coords!.lat}&lng=${coords!.lng}&radius=${radiusKm}`).then(r => r.data),
    enabled: !!coords,
    retry: false,
  })

  const filtered = apiEvents.filter((e: any) => {
    if (sportFilter === 'All') return true
    return e.sport?.name?.toLowerCase() === sportFilter.toLowerCase()
  }).filter((e: any) => {
    if (timeFilter === 'Any time') return true
    const d = new Date(e.scheduledAt)
    const now = new Date()
    const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1)
    const endWeek = new Date(now); endWeek.setDate(now.getDate() + 7)
    if (timeFilter === 'Today') return d.toDateString() === now.toDateString()
    if (timeFilter === 'Tomorrow') return d.toDateString() === tomorrow.toDateString()
    if (timeFilter === 'This week') return d <= endWeek
    return true
  })

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <TopBar greeting="Explore" sub="Find games near you" />
        <div style={{ flex: 1, display: 'flex', minWidth: 0, overflow: 'hidden' }}>
          {/* Left: filters + cards */}
          <div style={{ width: 440, flexShrink: 0, display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border-1)' }}>
            {/* Filters */}
            <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border-1)' }}>
              {/* Sport pills */}
              <div style={{ display: 'flex', gap: 6, overflow: 'auto', marginBottom: 10 }} className="no-scroll">
                {SPORTS_FILTERS.map(f => (
                  <button key={f} onClick={() => setSportFilter(f)} style={{ flexShrink: 0, padding: '6px 14px', borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: 'pointer', background: sportFilter === f ? 'var(--lime)' : 'var(--bg-2)', color: sportFilter === f ? '#0c1208' : 'var(--text-2)', border: `1px solid ${sportFilter === f ? 'transparent' : 'var(--border-1)'}` }}>
                    {f}
                  </button>
                ))}
              </div>
              {/* Time + distance */}
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ display: 'flex', gap: 4, padding: '4px', background: 'var(--bg-2)', borderRadius: 10, flex: 1 }}>
                  {TIMES.map(t => (
                    <button key={t} onClick={() => setTimeFilter(t)} style={{ flex: 1, padding: '6px 8px', borderRadius: 7, fontSize: 10, fontWeight: 600, cursor: 'pointer', background: timeFilter === t ? 'var(--bg-0)' : 'transparent', color: timeFilter === t ? 'var(--text-1)' : 'var(--text-3)', border: 'none' }}>
                      {t}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 4, padding: '4px', background: 'var(--bg-2)', borderRadius: 10 }}>
                  {DISTANCES.map(d => (
                    <button key={d} onClick={() => setDistFilter(d)} style={{ padding: '6px 10px', borderRadius: 7, fontSize: 10, fontWeight: 600, cursor: 'pointer', background: distFilter === d ? 'var(--bg-0)' : 'transparent', color: distFilter === d ? 'var(--text-1)' : 'var(--text-3)', border: 'none' }}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Cards */}
            <div style={{ flex: 1, overflow: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }} className="no-scroll">
              {filtered.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-3)', fontSize: 13, padding: 32 }}>
                  {coords ? 'No events found. Try adjusting filters or create one!' : 'Getting your location...'}
                </div>
              )}
              {filtered.map((e: any) => {
                const meta = SPORT_META[e.sport?.icon] || { emoji: '🏅', color: 'var(--lime)' }
                const joined = e.participants?.length || 0
                const spotsLeft = (e.maxPlayers || 10) - joined
                const hostInitials = e.createdBy?.name?.slice(0, 2) || 'U'
                return (
                  <div key={e.id} onClick={() => navigate(`/app/event/${e.id}`)} style={{ padding: 16, borderRadius: 18, background: 'var(--bg-1)', border: `1px solid ${hoveredPin === e.id ? 'rgba(181,255,71,0.4)' : 'var(--border-1)'}`, cursor: 'pointer', transition: 'border-color .15s' }} onMouseEnter={() => setHoveredPin(e.id)} onMouseLeave={() => setHoveredPin(null)}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: `${meta.color}1A`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{meta.emoji}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{e.title}</div>
                        <div style={{ display: 'flex', gap: 10, fontSize: 12, color: 'var(--text-3)' }}>
                          <span>{e.scheduledAt ? new Date(e.scheduledAt).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : 'Time TBD'}</span>
                        </div>
                      </div>
                      <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.05)', color: 'var(--text-2)', fontSize: 11, fontWeight: 600, border: '1px solid var(--border-1)' }}>{spotsLeft} spot{spotsLeft !== 1 ? 's' : ''}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Avatar name={hostInitials} size={26} />
                        <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{e.createdBy?.name || 'Anonymous'}</span>
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--lime)', fontWeight: 600 }}>Join →</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right: map */}
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden', background: 'var(--bg-0)' }}>
            <svg width="100%" height="100%" viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice">
              <rect width="600" height="500" fill="#161821"/>
              {/* Streets */}
              {[[0,120,600,16],[0,260,600,12],[0,380,600,10]].map(([x,y,w,h],i) => <rect key={`h${i}`} x={x} y={y} width={w} height={h} fill="#1D2030"/>)}
              {[[70,0,14,500],[230,0,12,500],[400,0,16,500],[520,0,10,500]].map(([x,y,w,h],i) => <rect key={`v${i}`} x={x} y={y} width={w} height={h} fill="#1D2030"/>)}
              {/* Blocks */}
              {[[85,20,130,90],[255,20,135,90],[420,20,90,90],[85,140,60,110],[155,140,65,110],[255,140,135,110],[420,140,90,110],[85,280,130,90],[255,280,135,90],[420,280,90,90],[85,400,130,90],[255,400,135,90]].map(([x,y,w,h],i) => (
                <rect key={i} x={x} y={y} width={w} height={h} rx="4" fill="#1a1d2a"/>
              ))}
              {/* Park */}
              <rect x="420" y="20" width="90" height="90" rx="6" fill="rgba(181,255,71,0.04)" stroke="rgba(181,255,71,0.1)" strokeWidth="1"/>
              <text x="465" y="70" textAnchor="middle" fill="rgba(181,255,71,0.3)" fontSize="10">PARK</text>
              {/* Event pins — map real events to decorative positions */}
              {filtered.slice(0, 6).map((e: any, idx: number) => {
                const pin = STATIC_PINS[idx] || { x: 300, y: 200 }
                const meta = SPORT_META[e.sport?.icon] || { emoji: '🏅', color: 'var(--lime)' }
                const isHov = hoveredPin === e.id
                return (
                  <g key={e.id} onClick={() => navigate(`/app/event/${e.id}`)} onMouseEnter={() => setHoveredPin(e.id)} onMouseLeave={() => setHoveredPin(null)} style={{ cursor: 'pointer' }}>
                    <circle cx={pin.x} cy={pin.y} r={isHov ? 22 : 16} fill={isHov ? 'rgba(181,255,71,0.2)' : 'rgba(110,168,255,0.12)'} stroke={isHov ? 'var(--lime)' : 'rgba(110,168,255,0.4)'} strokeWidth="1.5"/>
                    <text x={pin.x} y={pin.y + 6} textAnchor="middle" fontSize="14">{meta.emoji}</text>
                  </g>
                )
              })}
              {/* YOU */}
              <circle cx="310" cy="190" r="8" fill="var(--blue)"/>
              <circle cx="310" cy="190" r="14" fill="rgba(110,168,255,0.2)" stroke="var(--blue)" strokeWidth="1"/>
              <text x="310" y="215" textAnchor="middle" fill="var(--blue)" fontSize="9" fontWeight="bold">YOU</text>
            </svg>
            {/* Create event FAB */}
            <button onClick={() => navigate('/app/create')} style={{ position: 'absolute', bottom: 28, right: 28, display: 'flex', alignItems: 'center', gap: 8, padding: '14px 22px', borderRadius: 999, background: 'var(--lime)', color: '#0c1208', fontWeight: 700, fontSize: 14, boxShadow: '0 8px 28px rgba(181,255,71,0.3)', border: 'none', cursor: 'pointer' }}>
              {Icons.plus} Create event
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
