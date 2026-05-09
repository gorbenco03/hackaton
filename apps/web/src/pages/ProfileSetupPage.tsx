import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Logo } from '../components/ui/Logo'
import { Avatar } from '../components/ui/Avatar'
import { Icons } from '../components/ui/Icons'
import { useAuthStore } from '../store/authStore'
import { api } from '../lib/api'

export default function ProfileSetupPage() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const [bio, setBio] = useState('')
  const [location, setLocation] = useState('')
  const [aiSports, setAiSports] = useState<string[]>([])
  const [aiLoading, setAiLoading] = useState(false)

  const analyzeBio = async () => {
    if (!bio.trim()) return
    setAiLoading(true)
    try {
      const res = await api.post('/api/users/me/analyze-bio', { bio })
      setAiSports(res.data.sports || [])
    } catch {
      setAiSports([])
    } finally {
      setAiLoading(false)
    }
  }

  const checklist = [
    { label: 'Account created', done: true },
    { label: 'Sports selected', done: true },
    { label: 'Bio & location', done: bio.length > 0 && location.length > 0 },
  ]

  const saveProfile = useMutation({
    mutationFn: () => api.put('/api/users/me', { bio, city: location }),
    onSuccess: () => navigate('/app'),
  })

  const handleFinish = () => {
    if (bio || location) {
      saveProfile.mutate()
    } else {
      navigate('/app')
    }
  }

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      {/* Left panel */}
      <div style={{ width: 440, flexShrink: 0, background: 'var(--bg-1)', borderRight: '1px solid var(--border-1)', padding: '40px 40px', display: 'flex', flexDirection: 'column', gap: 32 }}>
        <Logo size={18} />
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Step 3 of 3</div>
          <div style={{ width: '100%', height: 4, borderRadius: 2, background: 'var(--bg-2)' }}>
            <div style={{ width: '100%', height: '100%', borderRadius: 2, background: 'var(--lime)' }} />
          </div>
        </div>
        <div>
          <h2 className="disp" style={{ fontSize: 38, marginBottom: 8 }}>Almost there.</h2>
          <p style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.5 }}>Fill in your profile so other players can find and trust you.</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {checklist.map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: 'var(--bg-2)', border: `1px solid ${item.done ? 'rgba(181,255,71,0.3)' : 'var(--border-1)'}` }}>
              <div style={{ width: 24, height: 24, borderRadius: 12, background: item.done ? 'var(--lime)' : 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.done ? '#0c1208' : 'var(--text-3)', flexShrink: 0 }}>
                {item.done ? Icons.check : <span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--border-2)', display: 'block' }} />}
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: item.done ? 'var(--text-1)' : 'var(--text-3)' }}>{item.label}</span>
            </div>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ padding: 16, borderRadius: 14, background: 'var(--lime-soft)', border: '1px solid rgba(181,255,71,0.3)' }}>
          <div style={{ fontSize: 12, color: 'var(--lime)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Why this matters</div>
          <p style={{ color: 'var(--text-2)', fontSize: 13, lineHeight: 1.5 }}>Players with complete profiles get matched 3x faster and receive captain invites more often.</p>
        </div>
      </div>

      {/* Right main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 80px' }}>
        <div style={{ width: '100%', maxWidth: 480 }}>
          {/* Avatar */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 36 }}>
            <div style={{ position: 'relative', marginBottom: 16 }}>
              <Avatar name={user?.name?.slice(0,2) || 'US'} size={140} ring />
              <button style={{ position: 'absolute', bottom: 4, right: 4, width: 36, height: 36, borderRadius: 18, background: 'var(--lime)', color: '#0c1208', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(181,255,71,0.35)' }}>
                {Icons.edit}
              </button>
            </div>
            <div className="disp" style={{ fontSize: 28 }}>{user?.name || 'Your Name'}</div>
            <div style={{ color: 'var(--text-3)', fontSize: 14, marginTop: 4 }}>@{user?.username || 'username'}</div>
          </div>

          {/* Bio */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Bio</span>
              <span onClick={analyzeBio} style={{ color: aiLoading ? 'var(--text-3)' : 'var(--lime)', fontSize: 11, textTransform: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                {Icons.spark} {aiLoading ? 'Analyzing...' : 'AI detect sports from bio'}
              </span>
            </div>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Football obsessed, casual basketball player, always down for a run..."
              rows={3}
              style={{ width: '100%', padding: '14px 16px', borderRadius: 12, background: 'var(--bg-1)', border: '1px solid var(--border-2)', color: 'var(--text-1)', fontSize: 14, fontFamily: 'var(--font-body)', outline: 'none', resize: 'none', lineHeight: 1.5 }}
            />
            {aiSports.length > 0 && (
              <div style={{ marginTop: 8, padding: '10px 14px', borderRadius: 10, background: 'var(--lime-soft)', border: '1px solid rgba(181,255,71,0.3)' }}>
                <div style={{ fontSize: 11, color: 'var(--lime)', fontWeight: 700, marginBottom: 6 }}>AI detected sports in your bio:</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {aiSports.map(s => (
                    <span key={s} style={{ padding: '3px 10px', borderRadius: 999, background: 'rgba(181,255,71,0.2)', color: 'var(--lime)', fontSize: 12, fontWeight: 600, border: '1px solid rgba(181,255,71,0.4)' }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Location */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Location</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderRadius: 12, background: 'var(--bg-1)', border: '1px solid var(--border-2)' }}>
              <span style={{ color: 'var(--text-3)' }}>{Icons.pin}</span>
              <input
                type="text"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="Bucharest, Romania"
                style={{ flex: 1, fontSize: 14, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-1)' }}
              />
              <span onClick={() => navigator.geolocation?.getCurrentPosition(pos => {
                fetch(`https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`)
                  .then(r => r.json()).then(d => setLocation(d.address?.city || d.address?.town || 'Your city'))
                  .catch(() => setLocation('Bucharest, Romania'))
              }, () => setLocation('Bucharest, Romania'))} style={{ fontSize: 12, color: 'var(--lime)', fontWeight: 600, cursor: 'pointer' }}>Detect</span>
            </div>
          </div>

          <button onClick={handleFinish} disabled={saveProfile.isPending} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '18px 0', borderRadius: 999, background: 'var(--lime)', color: '#0c1208', fontWeight: 700, fontSize: 16, boxShadow: '0 8px 32px rgba(181,255,71,0.25)', opacity: saveProfile.isPending ? 0.7 : 1 }}>
            {saveProfile.isPending ? 'Saving...' : <>{Icons.arrow} Let's go!</>}
          </button>
          <div style={{ textAlign: 'center', marginTop: 14, fontSize: 13, color: 'var(--text-3)', cursor: 'pointer' }} onClick={() => navigate('/app')}>
            Skip for now
          </div>
        </div>
      </div>
    </div>
  )
}
