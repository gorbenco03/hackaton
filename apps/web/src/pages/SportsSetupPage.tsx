import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Logo } from '../components/ui/Logo'
import { Icons } from '../components/ui/Icons'
import { api } from '../lib/api'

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

const SKILL_MAP: Record<string, 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'> = {
  Beginner: 'BEGINNER',
  Intermediate: 'INTERMEDIATE',
  Advanced: 'ADVANCED',
}

interface Sport { id: string; name: string; icon: string }

export default function SportsSetupPage() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<string[]>([])
  const [skills, setSkills] = useState<Record<string, string>>({})

  const { data: sportsData = [] } = useQuery<Sport[]>({
    queryKey: ['sports'],
    queryFn: () => api.get('/api/sports').then(r => r.data),
  })

  const saveSports = useMutation({
    mutationFn: (payload: { sportId: string; skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' }[]) =>
      api.put('/api/users/me/sports', { sports: payload }),
    onSuccess: () => navigate('/onboarding/profile'),
  })

  const toggle = (id: string) => setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])
  const setSkill = (id: string, lv: string) => setSkills(p => ({ ...p, [id]: lv }))

  const handleContinue = () => {
    if (!selected.length) { navigate('/onboarding/profile'); return }
    const payload = selected.map(id => ({
      sportId: id,
      skillLevel: SKILL_MAP[skills[id] || 'Beginner'],
    }))
    saveSports.mutate(payload)
  }

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-1)' }}>
        <Logo size={18} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: 'var(--text-3)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          <span>Step 2 of 3</span>
          <div style={{ width: 120, height: 4, borderRadius: 2, background: 'var(--bg-2)' }}>
            <div style={{ width: '66%', height: '100%', borderRadius: 2, background: 'var(--lime)' }} />
          </div>
        </div>
      </div>
      <div style={{ flex: 1, padding: '40px 80px', display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 56, overflow: 'auto' }} className="no-scroll">
        <div>
          <h1 className="disp" style={{ fontSize: 56, marginBottom: 8 }}>What do you play?</h1>
          <p style={{ color: 'var(--text-2)', fontSize: 15, marginBottom: 28 }}>Pick everything you'd say "yes" to.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
            {sportsData.map(s => {
              const meta = SPORT_META[s.icon] || { emoji: '🏅', color: 'var(--lime)' }
              const isSel = selected.includes(s.id)
              return (
                <div key={s.id} onClick={() => toggle(s.id)} style={{ padding: '20px 12px', borderRadius: 16, textAlign: 'center', cursor: 'pointer', background: isSel ? `linear-gradient(180deg, ${meta.color}1A 0%, var(--bg-1) 100%)` : 'var(--bg-1)', border: isSel ? `1.5px solid ${meta.color}` : '1px solid var(--border-1)', position: 'relative', boxShadow: isSel ? `0 0 24px ${meta.color}26` : 'none', transition: 'all .15s' }}>
                  <div style={{ fontSize: 32, marginBottom: 6 }}>{meta.emoji}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-1)' }}>{s.name}</div>
                  {isSel && <div style={{ position: 'absolute', top: 8, right: 8, width: 18, height: 18, borderRadius: 9, background: meta.color, color: '#0c1208', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>✓</div>}
                </div>
              )
            })}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Set your level · {selected.length} selected</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {selected.map(id => {
              const s = sportsData.find(x => x.id === id)!
              const meta = SPORT_META[s?.icon] || { emoji: '🏅', color: 'var(--lime)' }
              const lv = skills[id] || 'Beginner'
              return (
                <div key={id} style={{ padding: 14, borderRadius: 14, background: 'var(--bg-1)', border: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: `${meta.color}1A`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{meta.emoji}</div>
                  <div style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>{s?.name}</div>
                  <div style={{ display: 'flex', gap: 4, padding: 3, background: 'var(--bg-2)', borderRadius: 999 }}>
                    {['Beginner', 'Intermediate', 'Advanced'].map(l => (
                      <div key={l} onClick={() => setSkill(id, l)} style={{ padding: '5px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: 'pointer', background: lv === l ? meta.color : 'transparent', color: lv === l ? '#0c1208' : 'var(--text-2)' }}>
                        {l.slice(0, 3)}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
          {selected.length === 0 && <div style={{ color: 'var(--text-3)', fontSize: 14, padding: 20, textAlign: 'center' }}>Select sports from the left →</div>}
        </div>
      </div>
      <div style={{ padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-1)' }}>
        <button onClick={() => navigate('/auth')} style={{ padding: '12px 20px', borderRadius: 12, border: '1px solid var(--border-2)', background: 'transparent', color: 'var(--text-1)', fontWeight: 600 }}>← Back</button>
        <button onClick={handleContinue} disabled={saveSports.isPending} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 28px', borderRadius: 999, background: selected.length ? 'var(--lime)' : 'var(--bg-2)', color: selected.length ? '#0c1208' : 'var(--text-3)', fontWeight: 600 }}>
          {saveSports.isPending ? 'Saving...' : <>Continue {Icons.arrow}</>}
        </button>
      </div>
    </div>
  )
}
