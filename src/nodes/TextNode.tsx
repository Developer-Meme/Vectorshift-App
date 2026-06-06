import React, { useState, useCallback, useRef, useEffect } from 'react'
import { Position, Handle, useReactFlow } from 'reactflow'

const extractVariables = (text: string): string[] => {
  const regex = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g
  const found = new Set<string>()
  let match
  while ((match = regex.exec(text)) !== null) found.add(match[1])
  return Array.from(found)
}

const TypeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="4 7 4 4 20 4 20 7"/>
    <line x1="9" y1="20" x2="15" y2="20"/>
    <line x1="12" y1="4" x2="12" y2="20"/>
  </svg>
)

const TrashIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14H6L5 6"/>
    <path d="M10 11v6M14 11v6"/>
    <path d="M9 6V4h6v2"/>
  </svg>
)

interface TextNodeProps { id: string; data: { text?: string } }

export const TextNode = ({ id, data }: TextNodeProps) => {
  const [currText, setCurrText] = useState(data?.text || '{{input}}')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [width, setWidth] = useState(240)
  const [hovered, setHovered] = useState(false)
  const { deleteElements } = useReactFlow()
  const variables = extractVariables(currText)
  const color = '#c084fc'

  const resize = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.max(56, el.scrollHeight)}px`
    const longest = currText.split('\n').reduce((a, b) => (a.length > b.length ? a : b), '')
    setWidth(Math.max(240, Math.min(500, longest.length * 7.4 + 80)))
  }, [currText])

  useEffect(() => { resize() }, [currText, resize])

  const PAD_L = 22
  const PAD_R = 22

  return (
    <div
      className="vs-node"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width,
        background: 'linear-gradient(160deg, #181818 0%, #111118 100%)',
        border: `1px solid ${hovered ? color + '44' : 'rgba(155,89,255,0.16)'}`,
        borderRadius: 14,
        boxShadow: hovered
          ? `0 0 0 1px ${color}22, 0 8px 36px rgba(0,0,0,0.85), 0 0 28px rgba(192,132,252,0.12)`
          : '0 0 0 1px rgba(155,89,255,0.1), 0 4px 24px rgba(0,0,0,0.75)',
        fontFamily: 'var(--font-body)',
        position: 'relative',
        transition: 'width 0.12s ease, border-color 0.2s, box-shadow 0.2s',
      }}
    >
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${color}, ${color}44, transparent)`,
        borderRadius: '14px 14px 0 0', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 56,
        background: `${color}06`, borderRadius: '14px 14px 0 0', pointerEvents: 'none',
      }} />

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: `11px ${PAD_R}px 9px ${PAD_L}px`,
        borderBottom: '1px solid rgba(155,89,255,0.07)',
      }}>
        <div style={{
          width: 26, height: 26, borderRadius: 7, flexShrink: 0,
          background: `${color}22`, border: `1px solid ${color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', color,
        }}><TypeIcon /></div>
        <span style={{
          fontSize: 11, fontWeight: 700, fontFamily: 'var(--font-display)',
          color: 'var(--text-primary)', letterSpacing: '0.07em',
          textTransform: 'uppercase', flex: 1,
        }}>Text</span>
        <span style={{
          fontSize: 9, color: 'var(--text-disabled)', fontFamily: 'var(--font-mono)',
          maxWidth: hovered ? 48 : 72,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          transition: 'max-width 0.15s',
        }}>{id}</span>
        <button
          onClick={(e) => { e.stopPropagation(); deleteElements({ nodes: [{ id }] }) }}
          title="Delete node (Del / ⌫)"
          style={{
            width: 22, height: 22, borderRadius: 6, flexShrink: 0,
            background: hovered ? 'rgba(239,68,68,0.14)' : 'transparent',
            border: hovered ? '1px solid rgba(239,68,68,0.35)' : '1px solid transparent',
            color: hovered ? '#ef4444' : 'transparent',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s ease',
            pointerEvents: hovered ? 'all' : 'none',
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement
            el.style.background = 'rgba(239,68,68,0.28)'
            el.style.borderColor = 'rgba(239,68,68,0.65)'
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement
            el.style.background = 'rgba(239,68,68,0.14)'
            el.style.borderColor = 'rgba(239,68,68,0.35)'
          }}
        >
          <TrashIcon />
        </button>
      </div>

      {/* Body */}
      <div style={{
        padding: `10px ${PAD_R}px 13px ${PAD_L}px`,
        display: 'flex', flexDirection: 'column', gap: 8,
      }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{
            fontSize: 10, fontWeight: 600, letterSpacing: '0.07em',
            textTransform: 'uppercase', color: 'var(--text-muted)',
          }}>Content</span>
          <textarea
            ref={textareaRef}
            value={currText}
            onChange={(e) => setCurrText(e.target.value)}
            placeholder="Enter text… use {{variable}} for inputs"
            style={{
              resize: 'none', overflow: 'hidden', width: '100%',
              minHeight: 56, lineHeight: 1.6,
              fontFamily: 'var(--font-mono)', fontSize: 12,
            }}
          />
        </label>
        {variables.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {variables.map(v => (
              <span key={v} style={{
                fontSize: 10, fontFamily: 'var(--font-mono)',
                background: `${color}16`, border: `1px solid ${color}40`,
                color, borderRadius: 4, padding: '1px 7px',
              }}>{`{{${v}}}`}</span>
            ))}
          </div>
        )}
      </div>

      {/* Dynamic variable handles — labels sit inline above the dot */}
      {variables.map((v, i) => {
        const total = variables.length
        const pct = total === 1 ? 50 : (100 / (total + 1)) * (i + 1)
        return (
          <React.Fragment key={`${id}-var-${v}`}>
            <span style={{
              position: 'absolute', left: 14, top: `${pct}%`,
              transform: 'translateY(-50%)',
              fontSize: 8, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
              pointerEvents: 'none', whiteSpace: 'nowrap', lineHeight: 1,
            }}>{v}</span>
            <Handle
              id={`${id}-var-${v}`} type="target" position={Position.Left}
              style={{ top: `${pct}%`, background: color, borderColor: '#080808' }}
            />
          </React.Fragment>
        )
      })}

      <Handle
        id={`${id}-output`} type="source" position={Position.Right}
        style={{ background: color, borderColor: '#080808' }}
      />
    </div>
  )
}
