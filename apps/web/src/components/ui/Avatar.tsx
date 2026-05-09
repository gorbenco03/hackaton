const palette = [
  ['#FF8A4C','#C24A18'],['#6EA8FF','#2C5DBA'],['#B5FF47','#6FA82C'],
  ['#FFCB47','#B68515'],['#FF6E8A','#B23054'],['#59E0C2','#2D8A75'],
  ['#C58CFF','#7B3DC9'],['#5BC0FF','#1F6FAA'],
]
export function Avatar({ name = 'AB', size = 36, ring, avatarUrl }: { name?: string; size?: number; ring?: boolean; avatarUrl?: string }) {
  const seed = (name.charCodeAt(0) + name.charCodeAt(name.length - 1)) % palette.length
  const [a, b] = palette[seed]
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      {ring && <div style={{ position: 'absolute', inset: -3, borderRadius: '50%', background: 'linear-gradient(135deg, var(--lime), var(--lime-dim))', boxShadow: '0 0 14px rgba(181,255,71,0.4)' }} />}
      {avatarUrl ? (
        <img src={avatarUrl} alt={name} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', position: 'relative', border: ring ? '2px solid var(--bg-0)' : 'none' }} />
      ) : (
        <div style={{ width: size, height: size, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, textTransform: 'uppercase', color: '#0a0b0f', background: `linear-gradient(135deg, ${a} 0%, ${b} 100%)`, fontSize: size * 0.38, position: 'relative', border: ring ? '2px solid var(--bg-0)' : 'none', flexShrink: 0 }}>
          {name.slice(0,2).toUpperCase()}
        </div>
      )}
    </div>
  )
}
