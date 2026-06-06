import { useState, useRef, useCallback } from 'react'
import { Position } from 'reactflow'
import { BaseNode, NodeField } from './BaseNode'

const NeuralIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="5"  r="2"/>
    <circle cx="5"  cy="19" r="2"/>
    <circle cx="19" cy="19" r="2"/>
    <circle cx="12" cy="12" r="3"/>
    <line x1="12" y1="7"  x2="12" y2="9"/>
    <line x1="12" y1="15" x2="10" y2="17.3"/>
    <line x1="12" y1="15" x2="14" y2="17.3"/>
  </svg>
)

const FlameIcon = ({ color }: { color: string }) => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="1" strokeLinecap="round">
    <path d="M12 2c0 0-4 4-4 9a4 4 0 0 0 8 0c0-2-1-4-1-4s-1 3-3 3-2-2-2-4c0-2 2-4 2-4z"/>
  </svg>
)

interface LLMNodeProps { id: string; data: Record<string, unknown> }

export const LLMNode = ({ id, data }: LLMNodeProps) => {
  const [model, setModel] = useState('claude-3-opus')
  const [temperature, setTemperature] = useState(0.7)
  const trackRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const pct = (temperature / 2) * 100

  const startDrag = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    dragging.current = true
    const move = (ev: MouseEvent) => {
      if (!trackRef.current || !dragging.current) return
      const rect = trackRef.current.getBoundingClientRect()
      const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width))
      setTemperature(Math.round(ratio * 20) / 10)
    }
    const up = () => {
      dragging.current = false
      document.body.style.cursor = ''
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
    document.body.style.cursor = 'grabbing'
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }, [])

  const tempColor =
    temperature <= 0.6 ? '#9b59ff' :
    temperature <= 1.3 ? '#d4a017' :
                         '#f472b6'

  const tempLabel =
    temperature <= 0.4 ? 'Precise'  :
    temperature <= 0.8 ? 'Balanced' :
    temperature <= 1.3 ? 'Creative' :
                         'Chaotic'

  // The node body has two sections: model select (~46px) + temp slider (~78px) + gaps.
  // Total body ≈ 160px. Header ≈ 46px. Total ≈ 206px.
  // We want system handle at ~30% and prompt at ~70% of total card height.
  // With minHeight=210, those % values map well below the header.
  // response on right stays at 50%.

  return (
    <BaseNode
      id={id} data={data}
      category="llm"
      label="LLM"
      icon={<NeuralIcon />}
      width={268}
      minHeight={210}
      handles={[
        // system at top-third, prompt at bottom-third of left edge
        { id: `${id}-system`,   type: 'target', position: Position.Left,  label: 'system'   },
        { id: `${id}-prompt`,   type: 'target', position: Position.Left,  label: 'prompt'   },
        { id: `${id}-response`, type: 'source', position: Position.Right, label: 'response' },
      ]}
    >
      <NodeField label="Model">
        <select value={model} onChange={(e) => setModel(e.target.value)}>
          <option value="claude-3-opus">Claude 3 Opus</option>
          <option value="claude-sonnet">Claude Sonnet</option>
          <option value="claude-haiku">Claude Haiku</option>
          <option value="gpt-4o">GPT-4o</option>
          <option value="gpt-4-turbo">GPT-4 Turbo</option>
          <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
          <option value="gemini-pro">Gemini Pro</option>
          <option value="mistral-large">Mistral Large</option>
        </select>
      </NodeField>

      {/* Temperature */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {/* Label row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{
            fontSize: 10, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase',
            color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4,
          }}>
            <FlameIcon color={tempColor} />
            Temperature
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{
              fontSize: 9, color: tempColor, fontFamily: 'var(--font-mono)',
              opacity: 0.75, transition: 'color 0.2s',
            }}>{tempLabel}</span>
            <span style={{
              fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 700,
              color: tempColor,
              background: `${tempColor}18`, border: `1px solid ${tempColor}44`,
              borderRadius: 5, padding: '1px 7px',
              transition: 'color 0.2s, background 0.2s',
              minWidth: 32, textAlign: 'center',
            }}>
              {temperature.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Draggable track */}
        <div
          ref={trackRef}
          onMouseDown={startDrag}
          title="Drag to adjust temperature"
          style={{
            position: 'relative', height: 22,
            display: 'flex', alignItems: 'center',
            cursor: 'grab', userSelect: 'none',
            padding: '0 2px',
          }}
        >
          {/* Rail */}
          <div style={{
            position: 'absolute', left: 2, right: 2, height: 4,
            borderRadius: 2, background: 'rgba(155,89,255,0.12)', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', left: 0, top: 0, bottom: 0,
              width: `${pct}%`,
              background: `linear-gradient(90deg, #9b59ff, ${tempColor})`,
              borderRadius: 2,
              transition: 'width 0.04s linear, background 0.2s ease',
            }} />
          </div>

          {/* Thumb */}
          <div style={{
            position: 'absolute',
            left: `calc(${pct}% - 9px + 2px)`,
            width: 18, height: 18, borderRadius: '50%',
            background: `radial-gradient(circle at 38% 35%, ${tempColor}ff, ${tempColor}88)`,
            border: '2px solid #080808',
            boxShadow: `0 0 0 2px ${tempColor}33, 0 0 14px ${tempColor}77, 0 2px 6px rgba(0,0,0,0.6)`,
            transition: 'left 0.04s linear, background 0.2s ease, box-shadow 0.2s ease',
            cursor: 'grab',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 2,
          }}>
            <div style={{ display: 'flex', gap: 2 }}>
              {[0, 1].map(i => (
                <div key={i} style={{ width: 1.5, height: 6, borderRadius: 1, background: 'rgba(255,255,255,0.45)' }} />
              ))}
            </div>
          </div>

          {/* Ticks */}
          {[0, 0.25, 0.5, 0.75, 1.0].map(t => (
            <div key={t} style={{
              position: 'absolute',
              left: `calc(${t * 100}% + 2px)`,
              bottom: -1, width: 1, height: 4,
              background: 'rgba(155,89,255,0.25)', borderRadius: 1,
              transform: 'translateX(-50%)',
            }} />
          ))}
        </div>

        {/* Scale */}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          fontSize: 8, color: 'var(--text-disabled)', fontFamily: 'var(--font-mono)',
          padding: '0 2px',
        }}>
          <span>0.0</span><span>1.0</span><span>2.0</span>
        </div>
      </div>
    </BaseNode>
  )
}
