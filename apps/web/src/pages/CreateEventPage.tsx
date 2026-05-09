import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Sidebar } from '../components/layout/Sidebar'
import { Avatar } from '../components/ui/Avatar'
import { Icons } from '../components/ui/Icons'
import { api } from '../lib/api'
import { useAuthStore } from '../store/authStore'

const SPORT_META: Record<string, { emoji: string; color: string }> = {
  football:      { emoji: '⚽', color: 'var(--sp-football)' },
  basketball:    { emoji: '🏀', color: 'var(--sp-basketball)' },
  tennis:        { emoji: '🎾', color: 'var(--sp-tennis)' },
  volleyball:    { emoji: '🏐', color: 'var(--sp-volleyball)' },
  running:       { emoji: '🏃', color: 'var(--sp-running)' },
  cycling:       { emoji: '🚴', color: 'var(--sp-cycling)' },
  swimming:      { emoji: '🏊', color: 'var(--sp-swimming)' },
  badminton:     { emoji: '🏸', color: 'var(--sp-badminton)' },
  'table-tennis':{ emoji: '🏓', color: '#5BC0FF' },
  rugby:         { emoji: '🏉', color: '#FF8A4C' },
}

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'All levels']
const VISIBILITY = ['Public', 'Friends', 'Private']

interface Sport { id: string; name: string; icon: string }

export default function CreateEventPage() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const [sportId, setSportId] = useState('')
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [venue, setVenue] = useState('')
  const [maxPlayers, setMaxPlayers] = useState(10)
  const [skill, setSkill] = useState('All levels')
  const [visibility, setVisibility] = useState('Public')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  const { data: sports = [] } = useQuery<Sport[]>({
    queryKey: ['sports'],
    queryFn: () => api.get('/api/sports').then(r => r.data),
  })

  useEffect(() => {
    if (sports.length && !sportId) setSportId(sports[0].id)
  }, [sports])

  const selectedSport = sports.find(s => s.id === sportId) || sports[0]
  const sportMeta = selectedSport ? (SPORT_META[selectedSport.icon] || { emoji: '🏅', color: 'var(--lime)' }) : { emoji: '🏅', color: 'var(--lime)' }

  const handlePublish = async () => {
    if (!selectedSport) return
    setLoading(true)
    try {
      let scheduledAt: string | undefined
      if (date && time) {
        scheduledAt = new Date(`${date}T${time}`).toISOString()
      }
      await api.post('/api/events', {
        sportId: selectedSport.id,
        title: title || `${selectedSport.name} · ${venue || 'TBD'}`,
        venueName: venue || undefined,
        venueAddress: venue || undefined,
        scheduledAt,
        maxPlayers,
        isPublic: visibility === 'Public',
      })
      navigate('/app/explore')
    } catch {
      navigate('/app/explore')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', minWidth: 0, overflow: 'auto' }} className="no-scroll">
        <div style={{ flex: 1, padding: '32px 36px', display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 28, maxWidth: 1100, margin: '0 auto', width: '100%' }}>
          {/* Left form card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            <h1 className="disp" style={{ fontSize: 36, marginBottom: 24 }}>Create event</h1>
            <div style={{ padding: 28, borderRadius: 24, background: 'var(--bg-1)', border: '1px solid var(--border-1)', display: 'flex', flexDirection: 'column', gap: 22 }}>
              {/* Sport selector */}
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Sport</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                  {sports.slice(0, 10).map(s => {
                    const meta = SPORT_META[s.icon] || { emoji: '🏅', color: 'var(--lime)' }
                    return (
                      <div key={s.id} onClick={() => setSportId(s.id)} style={{ padding: '14px 8px', borderRadius: 12, textAlign: 'center', cursor: 'pointer', background: sportId === s.id ? `${meta.color}1A` : 'var(--bg-2)', border: sportId === s.id ? `1.5px solid ${meta.color}` : '1px solid var(--border-1)' }}>
                        <div style={{ fontSize: 22, marginBottom: 4 }}>{meta.emoji}</div>
                        <div style={{ fontSize: 10, fontWeight: 600, color: sportId === s.id ? 'var(--text-1)' : 'var(--text-3)' }}>{s.name}</div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Title */}
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Event title (optional)</div>
                <div style={{ padding: '13px 16px', borderRadius: 12, background: 'var(--bg-2)', border: '1px solid var(--border-2)' }}>
                  <input value={title} onChange={e => setTitle(e.target.value)} placeholder={`${selectedSport?.name || 'Sport'} · ${venue || 'Location TBD'}`} style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-1)', fontSize: 14 }} />
                </div>
              </div>

              {/* Date + Time */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Date</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '13px 16px', borderRadius: 12, background: 'var(--bg-2)', border: '1px solid var(--border-2)', color: 'var(--text-3)' }}>
                    {Icons.calendar}
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-1)', fontSize: 14 }} />
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Time</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '13px 16px', borderRadius: 12, background: 'var(--bg-2)', border: '1px solid var(--border-2)', color: 'var(--text-3)' }}>
                    {Icons.clock}
                    <input type="time" value={time} onChange={e => setTime(e.target.value)} style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-1)', fontSize: 14 }} />
                  </div>
                </div>
              </div>

              {/* Venue */}
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Venue</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '13px 16px', borderRadius: 12, background: 'var(--bg-2)', border: '1px solid var(--border-2)' }}>
                  {Icons.pin}
                  <input value={venue} onChange={e => setVenue(e.target.value)} placeholder="Arena Sportiva Titan, Bucharest..." style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-1)', fontSize: 14 }} />
                </div>
              </div>

              {/* Players + Skill */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Max players</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '13px 16px', borderRadius: 12, background: 'var(--bg-2)', border: '1px solid var(--border-2)' }}>
                    {Icons.user}
                    <input type="number" min={2} max={50} value={maxPlayers} onChange={e => setMaxPlayers(Number(e.target.value))} style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-1)', fontSize: 14 }} />
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Skill level</div>
                  <div style={{ display: 'flex', gap: 4, padding: 4, background: 'var(--bg-2)', borderRadius: 10 }}>
                    {SKILL_LEVELS.map(l => (
                      <button key={l} onClick={() => setSkill(l)} style={{ flex: 1, padding: '7px 4px', borderRadius: 7, fontSize: 10, fontWeight: 600, cursor: 'pointer', background: skill === l ? sportMeta.color : 'transparent', color: skill === l ? '#0c1208' : 'var(--text-3)', border: 'none' }}>
                        {l.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Visibility */}
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Visibility</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {VISIBILITY.map(v => (
                    <button key={v} onClick={() => setVisibility(v)} style={{ flex: 1, padding: '10px 0', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: visibility === v ? sportMeta.color : 'var(--bg-2)', color: visibility === v ? '#0c1208' : 'var(--text-2)', border: `1px solid ${visibility === v ? 'transparent' : 'var(--border-1)'}` }}>
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Note for players</div>
                <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Bring your boots, meet at gate B, etc." rows={3} style={{ width: '100%', padding: '13px 16px', borderRadius: 12, background: 'var(--bg-2)', border: '1px solid var(--border-2)', color: 'var(--text-1)', fontSize: 14, fontFamily: 'var(--font-body)', outline: 'none', resize: 'none', lineHeight: 1.5 }} />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 10 }}>
                <button style={{ flex: 1, padding: '13px 0', borderRadius: 12, border: '1px solid var(--border-2)', background: 'transparent', color: 'var(--text-1)', fontWeight: 600, fontSize: 14 }}>Save draft</button>
                <button onClick={handlePublish} disabled={loading || !selectedSport} style={{ flex: 2, padding: '13px 0', borderRadius: 12, background: sportMeta.color, color: '#0c1208', fontWeight: 700, fontSize: 14, opacity: loading ? 0.7 : 1 }}>
                  {loading ? 'Publishing...' : 'Publish event'}
                </button>
              </div>
            </div>
          </div>

          {/* Right: live preview */}
          <div style={{ position: 'sticky', top: 32 }}>
            <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12, marginTop: 60 }}>Live preview</div>
            <div style={{ padding: 24, borderRadius: 22, background: 'var(--bg-1)', border: '1px solid var(--border-1)', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
              {/* Sport banner */}
              <div style={{ height: 100, borderRadius: 16, background: `linear-gradient(135deg, ${sportMeta.color}1A 0%, var(--bg-2) 100%)`, border: `1px solid ${sportMeta.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, marginBottom: 18 }}>
                {sportMeta.emoji}
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700 }}>{title || `${selectedSport?.name || 'Sport'} · ${venue || 'Location TBD'}`}</h3>
                <span style={{ padding: '4px 10px', borderRadius: 999, background: 'var(--lime-soft)', color: 'var(--lime)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', border: '1px solid rgba(181,255,71,0.3)', flexShrink: 0, marginLeft: 8 }}>Open</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, color: 'var(--text-2)', fontSize: 13, marginBottom: 16 }}>
                {date && time && <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{Icons.calendar} {date} at {time}</div>}
                {venue && <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{Icons.pin} {venue}</div>}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{Icons.user} 0 / {maxPlayers} players</div>
              </div>
              {note && <div style={{ padding: '10px 14px', borderRadius: 10, background: 'var(--bg-2)', border: '1px solid var(--border-1)', fontSize: 12, color: 'var(--text-2)', marginBottom: 14, lineHeight: 1.5 }}>{note}</div>}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <Avatar name={user?.name?.slice(0,2) || 'U'} size={32} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{user?.name || 'You'}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-3)' }}>Event host</div>
                </div>
                <span style={{ marginLeft: 'auto', padding: '3px 10px', borderRadius: 999, background: `${sportMeta.color}1A`, color: sportMeta.color, fontSize: 10, fontWeight: 700, border: `1px solid ${sportMeta.color}40` }}>{skill}</span>
              </div>
              <button style={{ width: '100%', padding: '13px 0', borderRadius: 12, background: sportMeta.color, color: '#0c1208', fontWeight: 700, fontSize: 14 }}>Join event</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
