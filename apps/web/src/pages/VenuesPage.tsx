import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Sidebar } from '../components/layout/Sidebar'
import { Icons } from '../components/ui/Icons'

const VENUES = [
  { id: '1', name: 'Arena Sportiva Titan', distance: '1.2km', price: '80 RON/h', rating: 4.8, tags: ['Floodlit', 'Parking', 'Changing rooms'], sport: '⚽', x: 300, y: 140 },
  { id: '2', name: 'Bazilescu Sports Park', distance: '2.4km', price: '60 RON/h', rating: 4.5, tags: ['Outdoor', 'Free parking'], sport: '⚽', x: 160, y: 200 },
  { id: '3', name: 'Herastrau Court 4', distance: '3.1km', price: '100 RON/h', rating: 4.9, tags: ['Premium', 'Indoor', 'AC'], sport: '🎾', x: 440, y: 100 },
  { id: '4', name: 'Tineretului Arena', distance: '1.8km', price: '70 RON/h', rating: 4.6, tags: ['Floodlit', 'Showers'], sport: '🏀', x: 380, y: 240 },
  { id: '5', name: 'Drumul Taberei Ground', distance: '4.2km', price: '50 RON/h', rating: 4.2, tags: ['Budget', 'Outdoor'], sport: '⚽', x: 100, y: 280 },
]

const FILTERS = ['All', 'Football', 'Basketball', 'Tennis', 'Indoor', 'Floodlit', 'Budget']

export default function VenuesPage() {
  const { matchId } = useParams()
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [selected, setSelected] = useState<string | null>(null)
  const [suggested, setSuggested] = useState<string | null>(null)

  const filtered = VENUES.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) &&
    (activeFilter === 'All' || v.tags.some(t => t.toLowerCase().includes(activeFilter.toLowerCase())) || v.sport.includes(activeFilter))
  )

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', minWidth: 0 }}>
        {/* Left: venue list */}
        <div style={{ width: 400, flexShrink: 0, display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border-1)' }}>
          <div style={{ padding: '22px 20px', borderBottom: '1px solid var(--border-1)' }}>
            <h2 className="disp" style={{ fontSize: 24, marginBottom: 14 }}>Pick a venue</h2>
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
                {/* Image placeholder */}
                <div style={{ height: 100, borderRadius: 12, background: 'linear-gradient(135deg, var(--bg-2), var(--bg-3))', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, fontSize: 36, border: '1px solid var(--border-1)' }}>
                  {v.sport}
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{v.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--gold)' }}>★ {v.rating}</div>
                </div>
                <div style={{ display: 'flex', gap: 14, fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{Icons.pin} {v.distance}</span>
                  <span>{v.price}</span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  {v.tags.map(tag => (
                    <span key={tag} style={{ padding: '3px 8px', borderRadius: 999, background: 'var(--bg-2)', border: '1px solid var(--border-1)', fontSize: 10, color: 'var(--text-2)', fontWeight: 600 }}>{tag}</span>
                  ))}
                </div>
                <button onClick={e => { e.stopPropagation(); setSuggested(v.id) }} style={{ width: '100%', padding: '8px 0', borderRadius: 10, background: suggested === v.id ? 'var(--lime-soft)' : 'var(--bg-2)', color: suggested === v.id ? 'var(--lime)' : 'var(--text-2)', border: `1px solid ${suggested === v.id ? 'rgba(181,255,71,0.4)' : 'var(--border-1)'}`, fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>
                  {suggested === v.id ? '✓ Suggested to group' : 'Suggest to group'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: map */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <svg width="100%" height="100%" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice">
            <rect width="600" height="420" fill="#161821"/>
            {/* Streets */}
            <rect x="0" y="130" width="600" height="16" fill="#1D2030"/>
            <rect x="0" y="270" width="600" height="12" fill="#1D2030"/>
            <rect x="0" y="360" width="600" height="10" fill="#1D2030"/>
            <rect x="80" y="0" width="14" height="420" fill="#1D2030"/>
            <rect x="240" y="0" width="12" height="420" fill="#1D2030"/>
            <rect x="420" y="0" width="16" height="420" fill="#1D2030"/>
            <rect x="540" y="0" width="10" height="420" fill="#1D2030"/>
            {/* Blocks */}
            {[[95,20,135,100],[260,20,150,100],[440,20,90,100],[95,150,135,110],[260,150,150,110],[440,150,90,110],[95,290,60,60],[165,290,80,60],[260,290,150,60],[440,290,90,60]].map(([x,y,w,h],i) => (
              <rect key={i} x={x} y={y} width={w} height={h} rx="4" fill="#1a1d2a"/>
            ))}
            {/* Park area */}
            <rect x="440" y="20" width="90" height="100" rx="6" fill="rgba(181,255,71,0.05)" stroke="rgba(181,255,71,0.12)" strokeWidth="1"/>
            <text x="485" y="75" textAnchor="middle" fill="rgba(181,255,71,0.35)" fontSize="10">PARK</text>
            {/* Venue pins */}
            {VENUES.map(v => (
              <g key={v.id} onClick={() => setSelected(v.id)} style={{ cursor: 'pointer' }}>
                <circle cx={v.x} cy={v.y} r={selected === v.id ? 20 : 16} fill={selected === v.id ? 'rgba(181,255,71,0.25)' : 'rgba(110,168,255,0.15)'} stroke={selected === v.id ? 'var(--lime)' : 'rgba(110,168,255,0.5)'} strokeWidth="1.5"/>
                <text x={v.x} y={v.y + 6} textAnchor="middle" fontSize="14">{v.sport}</text>
                {suggested === v.id && <circle cx={v.x + 12} cy={v.y - 12} r="6" fill="var(--lime)"/>}
              </g>
            ))}
            {/* YOU */}
            <circle cx="200" cy="180" r="8" fill="var(--blue)"/>
            <circle cx="200" cy="180" r="14" fill="rgba(110,168,255,0.2)" stroke="var(--blue)" strokeWidth="1"/>
            <text x="200" y="205" textAnchor="middle" fill="var(--blue)" fontSize="9" fontWeight="bold">YOU</text>
          </svg>
          {/* Selected venue overlay */}
          {selected && (() => {
            const v = VENUES.find(x => x.id === selected)!
            return (
              <div style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', padding: '16px 22px', borderRadius: 18, background: 'var(--bg-0)', border: '1px solid var(--border-glow)', boxShadow: '0 12px 40px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: 16, minWidth: 340 }}>
                <div style={{ fontSize: 28 }}>{v.sport}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{v.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{v.distance} · {v.price} · ★{v.rating}</div>
                </div>
                <button onClick={() => setSuggested(v.id)} style={{ padding: '10px 18px', borderRadius: 12, background: 'var(--lime)', color: '#0c1208', fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>
                  {suggested === v.id ? '✓ Suggested' : 'Suggest'}
                </button>
              </div>
            )
          })()}
        </div>
      </div>
    </div>
  )
}
