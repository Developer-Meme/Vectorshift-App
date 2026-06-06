import { PipelineToolbar } from './Toolbar'
import { PipelineUI } from './PipelineUI'
import { SubmitButton } from './SubmitButton'

function App() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      height: '100vh', width: '100vw',
      overflow: 'hidden', background: 'var(--bg-void)',
    }}>
      {/* ── Top header bar ── */}
      <header style={{
        height: 46,
        background: 'linear-gradient(90deg, #0d0d0d, #0f0b18)',
        borderBottom: '1px solid rgba(155,89,255,0.14)',
        display: 'flex', alignItems: 'center',
        padding: '0 18px', gap: 12, flexShrink: 0,
        boxShadow: '0 1px 0 rgba(155,89,255,0.08)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{
            width: 26, height: 26, borderRadius: 7,
            background: 'linear-gradient(135deg, #9b59ff, #d4a017)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 800, color: '#080808',
            fontFamily: 'var(--font-display)',
            boxShadow: '0 0 12px rgba(155,89,255,0.4)',
          }}>V</div>
          <span style={{
            fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-display)',
            letterSpacing: '-0.01em',
            background: 'linear-gradient(90deg, #ede8ff 30%, #d4a017)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>VectorShift</span>
          <span style={{
            fontSize: 10, color: 'rgba(155,89,255,0.45)',
            fontFamily: 'var(--font-mono)',
          }}>/ pipeline-builder</span>
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Builder badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 9, fontFamily: 'var(--font-mono)',
          color: 'rgba(212,160,23,0.45)',
          letterSpacing: '0.08em',
        }}>
          <div style={{
            width: 5, height: 5, borderRadius: '50%',
            background: 'var(--gold)', opacity: 0.6,
            boxShadow: '0 0 6px rgba(212,160,23,0.6)',
          }} />
          BUILT BY VECTORSHIFT × VICTOR MEME
        </div>

        {/* Version tag */}
        <span style={{
          fontSize: 9, color: 'var(--text-muted)',
          background: 'rgba(155,89,255,0.08)',
          border: '1px solid rgba(155,89,255,0.15)',
          borderRadius: 4, padding: '2px 7px',
          fontFamily: 'var(--font-mono)',
        }}>v1.0</span>
      </header>

      {/* ── Main workspace ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
        <PipelineToolbar />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <PipelineUI />
          <SubmitButton />
        </div>
      </div>
    </div>
  )
}

export default App
