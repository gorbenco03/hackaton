export function Logo({ size = 22 }: { size?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: size + 4, height: size + 4, borderRadius: 9, background: 'var(--lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 18px rgba(181,255,71,0.35)' }}>
        <svg width={size - 4} height={size - 4} viewBox="0 0 16 16" fill="none">
          <path d="M9 1L2 9h4l-1 6 7-8H8l1-6z" fill="#0c1208"/>
        </svg>
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: size, letterSpacing: '-0.01em', color: 'var(--text-1)', lineHeight: 1, textTransform: 'uppercase' }}>
        ShowUp<span style={{ color: 'var(--lime)' }}>2</span>Move
      </div>
    </div>
  )
}
