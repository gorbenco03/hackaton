import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Sidebar } from '../components/layout/Sidebar'
import { Icons } from '../components/ui/Icons'
import { api } from '../lib/api'
import { LeafletMap } from '../components/ui/LeafletMap'
import type { MapVenue } from '../components/ui/LeafletMap'

// Timișoara sports venues with real coordinates
const FALLBACK_VENUES = [
  { id: '1', name: 'Complexul Sportiv Olimpia', distance: '0.8km', price: '70 RON/h', rating: 4.7, tags: ['Floodlit', 'Parking', 'Changing rooms'], sport: '⚽', lat: 45.7489, lng: 21.2087 },
  { id: '2', name: 'Sala Olimpia (Indoor)',      distance: '0.9km', price: '90 RON/h', rating: 4.8, tags: ['Indoor', 'AC', 'Premium'],               sport: '🏀', lat: 45.7510, lng: 21.2100 },
  { id: '3', name: 'Terenuri Parcul Central',    distance: '1.4km', price: '50 RON/h', rating: 4.4, tags: ['Outdoor', 'Free parking', 'Budget'],      sport: '⚽', lat: 45.7558, lng: 21.2260 },
  { id: '4', name: 'Club Tenis Politehnica',     distance: '2.1km', price: '60 RON/h', rating: 4.6, tags: ['Indoor', 'Showers', 'Rackets available'], sport: '🎾', lat: 45.7447, lng: 21.2289 },
  { id: '5', name: 'Baza Sportiva Gheorghe Radu',distance: '2.8km', price: '40 RON/h', rating: 4.2, tags: ['Outdoor', 'Floodlit', 'Budget'],          sport: '⚽', lat: 45.7380, lng: 21.1950 },
  { id: '6', name: 'Sala Polivalenta Timisoara', distance: '3.2km', price: '120 RON/h',rating: 4.9, tags: ['Indoor', 'AC', 'Premium', 'Showers'],     sport: '🏐', lat: 45.7430, lng: 21.2380 },
]

const SPORT_EMOJI: Record<string, string> = {
  football: '⚽', basketball: '🏀', tennis: '🎾', volleyball: '🏐',
  running: '🏃', cycling: '🚴', swimming: '🏊', badminton: '🏸',
  'table-tennis': '🏓', rugby: '🏉',
}

const FILTERS = ['All', 'Football', 'Basketball', 'Tennis', 'Indoor', 'Floodlit', 'Budget']

export default function VenuesPage() {
  const { matchId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [selected, setSelected] = useState<string | null>(null)
  const [suggested, setSuggested] = useState<string | null>(null)
  const [pollMsg, setPollMsg] = useState<string | null>(null)
  const [showAddVenue, setShowAddVenue] = useState(false)
  const [newVenue, setNewVenue] = useState({ name: '', address: '', lat: '', lng: '', pricePerHour: '', tags: '' })

  // Fetch current match to get sport info and member coordinates
  const { data: match } = useQuery({
    queryKey: ['match', matchId],
    queryFn: () => api.get(`/api/matches/${matchId}`).then(r => r.data),
    retry: false,
    enabled: !!matchId,
  })

  const sportName = match?.sport?.name || ''
  const sportIcon = match?.sport?.icon || ''

  // Compute match center from members' coordinates (or fallback to Timișoara)
  const membersWithCoords = (match?.members || [])
    .map((m: any) => m.user || m)
    .filter((u: any) => u.latitude && u.longitude)
  const matchCenter: [number, number] = membersWithCoords.length > 0
    ? [
        membersWithCoords.reduce((s: number, u: any) => s + u.latitude, 0) / membersWithCoords.length,
        membersWithCoords.reduce((s: number, u: any) => s + u.longitude, 0) / membersWithCoords.length,
      ]
    : [45.7489, 21.2087] // Timișoara fallback

  const [centerLat, centerLng] = matchCenter

  // Fetch weather for smart venue recommendations using match city coordinates
  const { data: weather } = useQuery({
    queryKey: ['weather', centerLat, centerLng],
    queryFn: () => api.get(`/api/weather?lat=${centerLat}&lng=${centerLng}`).then(r => r.data),
    retry: false,
    staleTime: 1000 * 60 * 30,
  })
  const isBadWeather = weather?.description?.toLowerCase().includes('rain') || weather?.description?.toLowerCase().includes('storm') || weather?.description?.toLowerCase().includes('snow')

  // Fetch custom venues (user-created)
  const { data: customVenues = [] } = useQuery<any[]>({
    queryKey: ['venues', 'custom'],
    queryFn: () => api.get('/api/venues/custom').then(r => r.data || []).catch(() => []),
    retry: false,
  })

  // Fetch real venues from API (Google Places), fallback to static if unavailable
  const { data: apiVenues = null } = useQuery<any[] | null>({
    queryKey: ['venues', sportName, centerLat, centerLng],
    queryFn: () =>
      api.get(`/api/venues/search?lat=${centerLat}&lng=${centerLng}&sport=${encodeURIComponent(sportName)}&query=sport`)
        .then(r => (r.data?.length > 0 ? r.data : null))
        .catch(() => null),
    retry: false,
    enabled: !!sportName,
  })

  // Real coordinates spread around match center for API venues without coords
  const CENTER_OFFSETS = [
    [centerLat, centerLng],
    [centerLat + 0.018, centerLng - 0.022], [centerLat - 0.017, centerLng + 0.017],
    [centerLat + 0.033, centerLng + 0.027], [centerLat - 0.027, centerLng - 0.032],
    [centerLat + 0.040, centerLng - 0.005], [centerLat + 0.021, centerLng + 0.022],
    [centerLat - 0.009, centerLng + 0.002], [centerLat + 0.023, centerLng + 0.007],
    [centerLat - 0.002, centerLng - 0.043],
  ]

  // Map custom venues to display format
  const mappedCustom = customVenues.map((v: any, i: number) => ({
    id: v.placeId || `custom_${i}`,
    name: v.name,
    distance: '?',
    price: v.pricePerHour ? `${v.pricePerHour} RON/h` : 'Contact for price',
    rating: v.rating || 4.0,
    tags: ['Custom', ...(v.tags || [])],
    sport: SPORT_EMOJI[v.sport?.toLowerCase()] || '🏟️',
    lat: v.location?.lat || CENTER_OFFSETS[i % CENTER_OFFSETS.length][0],
    lng: v.location?.lng || CENTER_OFFSETS[i % CENTER_OFFSETS.length][1],
  }))

  // Map API venues to our display format, or use fallback
  const venues = [
    ...mappedCustom,
    ...(apiVenues
      ? apiVenues.map((v: any, i: number) => ({
          id: v.placeId || String(i),
          name: v.name,
          distance: `${(0.5 + i * 0.7).toFixed(1)}km`,
          price: 'Contact for price',
          rating: v.rating || 4.5,
          tags: (v.openNow === true ? ['Open now'] : ['Check availability']).concat(
            (v.types || []).slice(0, 2).map((t: string) => t.replace(/_/g, ' '))
          ),
          sport: SPORT_EMOJI[sportIcon] || '🏟️',
          lat: v.location?.lat || BUCHAREST_OFFSETS[i % BUCHAREST_OFFSETS.length][0],
          lng: v.location?.lng || BUCHAREST_OFFSETS[i % BUCHAREST_OFFSETS.length][1],
        }))
      : FALLBACK_VENUES),
  ]

  const addVenueMutation = useMutation({
    mutationFn: () => api.post('/api/venues', {
      name: newVenue.name,
      address: newVenue.address,
      sport: sportName || '',
      lat: parseFloat(newVenue.lat) || centerLat,
      lng: parseFloat(newVenue.lng) || centerLng,
      pricePerHour: newVenue.pricePerHour ? parseFloat(newVenue.pricePerHour) : undefined,
      tags: newVenue.tags ? newVenue.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    }),
    onSuccess: () => {
      setShowAddVenue(false)
      setNewVenue({ name: '', address: '', lat: '', lng: '', pricePerHour: '', tags: '' })
      queryClient.invalidateQueries({ queryKey: ['venues'] })
      setPollMsg('Venue added!')
      setTimeout(() => setPollMsg(null), 3000)
    },
  })

  const suggestPoll = useMutation({
    mutationFn: (venueName: string) =>
      api.post(`/api/groups/${matchId}/polls`, {
        type: 'VENUE',
        question: 'Where should we play?',
        options: venues.map(v => v.name),
      }),
    onSuccess: (_data, venueName) => {
      setSuggested(venues.find(v => v.name === venueName)?.id || null)
      setPollMsg('Venue poll sent to the group!')
      setTimeout(() => setPollMsg(null), 3000)
    },
    onError: () => {
      setPollMsg('Could not create poll.')
      setTimeout(() => setPollMsg(null), 3000)
    },
  })

  const filtered = venues
    .filter(v =>
      v.name.toLowerCase().includes(search.toLowerCase()) &&
      (activeFilter === 'All' || v.tags.some((t: string) => t.toLowerCase().includes(activeFilter.toLowerCase())) || v.sport.includes(activeFilter))
    )
    // When bad weather, sort indoor venues first
    .sort((a, b) => {
      if (!isBadWeather) return 0
      const aIndoor = a.tags.some((t: string) => t.toLowerCase().includes('indoor'))
      const bIndoor = b.tags.some((t: string) => t.toLowerCase().includes('indoor'))
      return aIndoor === bIndoor ? 0 : aIndoor ? -1 : 1
    })

  // Price estimation based on sport + players
  const memberCount = match?.members?.length || 10
  function estimatePrice(basePrice: string): string {
    const match = basePrice.match(/\d+/)
    if (!match) return basePrice
    const perHour = parseInt(match[0])
    const total = perHour * memberCount
    return `${basePrice} · ~${total} RON total for ${memberCount} players`
  }

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', minWidth: 0 }}>
        {/* Left: venue list */}
        <div style={{ width: 400, flexShrink: 0, display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border-1)' }}>
          <div style={{ padding: '22px 20px', borderBottom: '1px solid var(--border-1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <button onClick={() => navigate(-1)} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border-2)', background: 'transparent', color: 'var(--text-2)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>← Back</button>
              <h2 className="disp" style={{ fontSize: 22, flex: 1 }}>
                Pick a venue {sportName && <span style={{ fontSize: 15, color: 'var(--text-3)', fontWeight: 400 }}>· {sportName}</span>}
              </h2>
              <button onClick={() => setShowAddVenue(true)} style={{ padding: '6px 12px', borderRadius: 8, background: 'var(--lime)', color: '#0c1208', fontSize: 12, fontWeight: 700, border: 'none', cursor: 'pointer' }}>+ Add venue</button>
            </div>
            {isBadWeather && (
              <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(255,138,76,0.12)', border: '1px solid rgba(255,138,76,0.3)', color: 'var(--orange)', fontSize: 11, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                🌧️ {weather?.description} today — we recommend Indoor venues
              </div>
            )}
            {weather && !isBadWeather && (
              <div style={{ padding: '6px 10px', borderRadius: 8, background: 'var(--lime-soft)', border: '1px solid rgba(181,255,71,0.3)', color: 'var(--lime)', fontSize: 11, fontWeight: 600, marginBottom: 8 }}>
                ☀️ {Math.round(weather.temp)}°C · Great conditions for outdoor play!
              </div>
            )}
            {apiVenues && (
              <div style={{ padding: '6px 10px', borderRadius: 8, background: 'rgba(110,168,255,0.1)', border: '1px solid rgba(110,168,255,0.3)', color: 'var(--blue)', fontSize: 11, fontWeight: 600, marginBottom: 8 }}>
                Real venues near you (Google Places)
              </div>
            )}
            {pollMsg && <div style={{ padding: '8px 12px', borderRadius: 8, background: 'var(--lime-soft)', border: '1px solid rgba(181,255,71,0.4)', color: 'var(--lime)', fontSize: 12, fontWeight: 600, marginBottom: 10 }}>{pollMsg}</div>}
            {/* Search */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, background: 'var(--bg-1)', border: '1px solid var(--border-1)', marginBottom: 10, color: 'var(--text-3)', fontSize: 13 }}>
              {Icons.search}
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search venues..." style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-1)', fontSize: 13 }} />
            </div>
            {/* Filter pills */}
            <div style={{ display: 'flex', gap: 6, overflow: 'auto', paddingBottom: 2 }} className="no-scroll">
              {FILTERS.map(f => (
                <button key={f} onClick={() => setActiveFilter(f)} style={{ flexShrink: 0, padding: '5px 12px', borderRadius: 999, fontSize: 11, fontWeight: 600, background: activeFilter === f ? 'var(--lime)' : 'var(--bg-2)', color: activeFilter === f ? '#0c1208' : 'var(--text-2)', border: `1px solid ${activeFilter === f ? 'transparent' : 'var(--border-1)'}`, cursor: 'pointer' }}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div style={{ flex: 1, overflow: 'auto' }} className="no-scroll">
            {filtered.map(v => (
              <div key={v.id} onClick={() => setSelected(v.id)} style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-1)', cursor: 'pointer', background: selected === v.id ? 'var(--bg-1)' : 'transparent', borderLeft: `3px solid ${selected === v.id ? 'var(--lime)' : 'transparent'}` }}>
                <div style={{ height: 100, borderRadius: 12, background: 'linear-gradient(135deg, var(--bg-2), var(--bg-3))', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, fontSize: 36, border: '1px solid var(--border-1)' }}>
                  {v.sport}
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{v.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--gold)' }}>★ {typeof v.rating === 'number' ? v.rating.toFixed(1) : v.rating}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{Icons.pin} {v.distance}</span>
                  <span style={{ color: 'var(--lime)', fontWeight: 600 }}>{estimatePrice(v.price)}</span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  {v.tags.map((tag: string) => (
                    <span key={tag} style={{ padding: '3px 8px', borderRadius: 999, background: 'var(--bg-2)', border: '1px solid var(--border-1)', fontSize: 10, color: 'var(--text-2)', fontWeight: 600 }}>{tag}</span>
                  ))}
                </div>
                <button onClick={e => { e.stopPropagation(); suggestPoll.mutate(v.name) }} disabled={suggestPoll.isPending} style={{ width: '100%', padding: '8px 0', borderRadius: 10, background: suggested === v.id ? 'var(--lime-soft)' : 'var(--bg-2)', color: suggested === v.id ? 'var(--lime)' : 'var(--text-2)', border: `1px solid ${suggested === v.id ? 'rgba(181,255,71,0.4)' : 'var(--border-1)'}`, fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>
                  {suggested === v.id ? 'Suggested to group' : 'Suggest to group'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: real Leaflet map */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <LeafletMap
            center={matchCenter}
            venues={venues.map(v => ({ id: v.id, name: v.name, lat: v.lat, lng: v.lng, emoji: v.sport, rating: v.rating, price: v.price } as MapVenue))}
            selectedId={selected}
            onSelect={setSelected}
            userLat={centerLat}
            userLng={centerLng}
            flyToSelected
          />
          {selected && (() => {
            const v = venues.find(x => x.id === selected)!
            return (
              <div style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', padding: '16px 22px', borderRadius: 18, background: 'var(--bg-0)', border: '1px solid var(--border-glow)', boxShadow: '0 12px 40px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: 16, minWidth: 340, zIndex: 1000 }}>
                <div style={{ fontSize: 28 }}>{v.sport}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{v.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{v.distance} · {v.price} · ★{typeof v.rating === 'number' ? v.rating.toFixed(1) : v.rating}</div>
                </div>
                <button onClick={() => suggestPoll.mutate(v.name)} disabled={suggestPoll.isPending} style={{ padding: '10px 18px', borderRadius: 12, background: 'var(--lime)', color: '#0c1208', fontWeight: 600, fontSize: 12, cursor: 'pointer', border: 'none' }}>
                  {suggested === v.id ? 'Suggested' : 'Suggest'}
                </button>
              </div>
            )
          })()}
        </div>
      </div>

      {/* Add venue modal */}
      {showAddVenue && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--bg-0)', border: '1px solid var(--border-glow)', borderRadius: 20, padding: 28, width: 400, boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
            <h3 className="disp" style={{ fontSize: 20, marginBottom: 20 }}>Add a venue</h3>
            {[
              { label: 'Venue name *', key: 'name', placeholder: 'e.g. Arena Sportiva Titan' },
              { label: 'Address *', key: 'address', placeholder: 'e.g. Str. Lungă 12, Timișoara' },
              { label: 'Latitude', key: 'lat', placeholder: '45.7489' },
              { label: 'Longitude', key: 'lng', placeholder: '21.2087' },
              { label: 'Price per hour (RON)', key: 'pricePerHour', placeholder: '80' },
              { label: 'Tags (comma separated)', key: 'tags', placeholder: 'Indoor, Floodlit, Parking' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 4 }}>{f.label}</div>
                <input
                  value={(newVenue as any)[f.key]}
                  onChange={e => setNewVenue(prev => ({ ...prev, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 10, background: 'var(--bg-1)', border: '1px solid var(--border-1)', color: 'var(--text-1)', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button onClick={() => setShowAddVenue(false)} style={{ flex: 1, padding: '10px 0', borderRadius: 12, background: 'var(--bg-2)', color: 'var(--text-2)', border: '1px solid var(--border-1)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Cancel</button>
              <button
                onClick={() => addVenueMutation.mutate()}
                disabled={!newVenue.name || !newVenue.address || addVenueMutation.isPending}
                style={{ flex: 2, padding: '10px 0', borderRadius: 12, background: 'var(--lime)', color: '#0c1208', border: 'none', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
              >
                {addVenueMutation.isPending ? 'Saving...' : 'Add venue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
