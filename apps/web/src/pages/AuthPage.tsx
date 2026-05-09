import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Logo } from '../components/ui/Logo'
import { Icons } from '../components/ui/Icons'
import { useAuthStore } from '../store/authStore'

export default function AuthPage() {
  const navigate = useNavigate()
  const { login, register } = useAuthStore()
  const [mode, setMode] = useState<'register' | 'login'>('register')
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    setLoading(true); setError('')
    try {
      if (mode === 'register') {
        await register(form.email, form.password, form.name, form.username)
        navigate('/onboarding/sports')
      } else {
        await login(form.email, form.password)
        navigate('/app')
      }
    } catch (e: any) {
      setError(e.response?.data?.error || 'Something went wrong')
    } finally { setLoading(false) }
  }

  const fields = mode === 'register'
    ? [{ label: 'Full name', key: 'name', icon: Icons.user }, { label: 'Username', key: 'username', icon: Icons.user }, { label: 'Email', key: 'email', icon: Icons.send }, { label: 'Password', key: 'password', type: 'password', icon: Icons.settings }]
    : [{ label: 'Email', key: 'email', icon: Icons.send }, { label: 'Password', key: 'password', type: 'password', icon: Icons.settings }]

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
      {/* Left poster */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', background: 'linear-gradient(160deg, #1d2030 0%, #0F1014 100%)', padding: 56, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ position: 'absolute', top: -100, left: -100, width: 600, height: 600, background: 'radial-gradient(circle, rgba(181,255,71,0.18) 0%, transparent 60%)' }} />
        <Logo size={20} />
        <div style={{ position: 'relative' }}>
          <div className="disp" style={{ fontSize: 76, color: 'var(--text-1)', lineHeight: 0.9, marginBottom: 22 }}>
            Tonight's<br /><span style={{ color: 'var(--lime)' }}>your</span> game.
          </div>
          <p style={{ color: 'var(--text-2)', fontSize: 16, maxWidth: 380, lineHeight: 1.5 }}>14,200 players matched this month. No group chats. No flaky plans. Just sport.</p>
        </div>
        <div style={{ display: 'flex', gap: 24, color: 'var(--text-3)', fontSize: 12, position: 'relative' }}>
          <span><span style={{ color: 'var(--lime)' }}>●</span> 38 cities live</span>
          <span><span style={{ color: 'var(--orange)' }}>●</span> 312 games tonight</span>
          <span><span style={{ color: 'var(--blue)' }}>●</span> 4.9★ avg match</span>
        </div>
      </div>
      {/* Right form */}
      <div style={{ width: 480, background: 'var(--bg-0)', display: 'flex', flexDirection: 'column', padding: '56px 48px', justifyContent: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Step 1 of 3</div>
        <h2 className="disp" style={{ fontSize: 42, marginBottom: 8 }}>{mode === 'register' ? 'Create account' : 'Welcome back'}</h2>
        <p style={{ color: 'var(--text-2)', fontSize: 14, marginBottom: 26 }}>One tap from "I want to play" to "you're in".</p>
        {error && <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(255,110,110,0.1)', border: '1px solid rgba(255,110,110,0.3)', color: 'var(--danger)', fontSize: 13, marginBottom: 14 }}>{error}</div>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {fields.map(f => (
            <div key={f.key}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, marginBottom: 6 }}>{f.label}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderRadius: 12, background: 'var(--bg-1)', border: '1px solid var(--border-2)' }}>
                <span style={{ color: 'var(--text-3)' }}>{f.icon}</span>
                <input type={f.type || 'text'} value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  style={{ flex: 1, fontSize: 14, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-1)' }} placeholder={f.label} />
              </div>
            </div>
          ))}
        </div>
        <button onClick={handleSubmit} disabled={loading} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '16px 0', borderRadius: 999, background: 'var(--lime)', color: '#0c1208', fontWeight: 600, fontSize: 15, marginTop: 22, opacity: loading ? 0.7 : 1 }}>
          {loading ? 'Loading...' : mode === 'register' ? 'Continue →' : 'Sign in →'}
        </button>
        <div style={{ marginTop: 22, fontSize: 13, color: 'var(--text-2)', textAlign: 'center' }}>
          {mode === 'register' ? 'Already a player? ' : "Don't have an account? "}
          <span onClick={() => setMode(m => m === 'register' ? 'login' : 'register')} style={{ color: 'var(--lime)', fontWeight: 600, cursor: 'pointer' }}>
            {mode === 'register' ? 'Sign in' : 'Create account'}
          </span>
        </div>
      </div>
    </div>
  )
}
