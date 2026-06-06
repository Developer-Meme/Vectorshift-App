import React, { ReactNode, useState } from 'react'
import { Handle, Position, useReactFlow } from 'reactflow'

export interface HandleConfig {
  id: string
  type: 'source' | 'target'
  position: Position
  style?: React.CSSProperties
  label?: string
}

export interface BaseNodeProps {
  id: string
  data: Record<string, unknown>
  category: NodeCategory
  label: string
  icon?: ReactNode
  handles?: HandleConfig[]
  children?: ReactNode
  width?: number | string
  minHeight?: number
  autoSize?: boolean
}

export type NodeCategory =
  | 'input' | 'output' | 'llm' | 'text'
  | 'api' | 'transform' | 'filter' | 'merge' | 'split'

const CATEGORY_META: Record<NodeCategory, { color: string }> = {
  input:     { color: '#a855f7' },
  output:    { color: '#d4a017' },
  llm:       { color: '#d4a017' },
  text:      { color: '#c084fc' },
  api:       { color: '#f472b6' },
  transform: { color: '#818cf8' },
  filter:    { color: '#fb923c' },
  merge:     { color: '#e879f9' },
  split:     { color: '#a3e635' },
}

const TrashIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14H6L5 6"/>
    <path d="M10 11v6M14 11v6"/>
    <path d="M9 6V4h6v2"/>
  </svg>
)

export const BaseNode: React.FC<BaseNodeProps> = ({
  id,
  category,
  label,
  icon,
  handles = [],
  children,
  width = 240,
  minHeight = 80,
  autoSize = false,
}) => {
  const { color } = CATEGORY_META[category]
  const [hovered, setHovered] = useState(false)
  const { deleteElements } = useReactFlow()

  const hasLeft  = handles.some(h => h.position === Position.Left)
  const hasRight = handles.some(h => h.position === Position.Right)

  // Extra horizontal padding so content never sits under a handle dot
  const padLeft  = hasLeft  ? 22 : 14
  const padRight = hasRight ? 22 : 14

  const leftHandles  = handles.filter(h => h.position === Position.Left)
  const rightHandles = handles.filter(h => h.position === Position.Right)

  return (
    <div
      className="vs-node"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: autoSize ? 'auto' : width,
        minWidth: autoSize ? 200 : undefined,
        minHeight,
        background: 'linear-gradient(160deg, #181818 0%, #111118 100%)',
        border: `1px solid ${hovered ? color + '44' : 'rgba(155,89,255,0.16)'}`,
        borderRadius: 14,
        boxShadow: hovered
          ? `0 0 0 1px ${color}22, 0 8px 36px rgba(0,0,0,0.85), 0 0 28px ${color}18`
          : '0 0 0 1px rgba(155,89,255,0.1), 0 4px 24px rgba(0,0,0,0.75)',
        fontFamily: 'var(--font-body)',
        position: 'relative',
        overflow: 'visible',
        transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
      }}
    >
      {/* Accent bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${color}, ${color}44, transparent)`,
        borderRadius: '14px 14px 0 0',
        pointerEvents: 'none',
      }} />

      {/* Inner glow */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 56,
        background: `linear-gradient(180deg, ${color}07 0%, transparent 100%)`,
        borderRadius: '14px 14px 0 0',
        pointerEvents: 'none',
      }} />

      {/* ── Header ─────────────────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: `11px ${padRight}px 9px ${padLeft}px`,
        borderBottom: '1px solid rgba(155,89,255,0.07)',
      }}>
        {/* Icon badge */}
        <div style={{
          width: 26, height: 26, borderRadius: 7, flexShrink: 0,
          background: `linear-gradient(135deg, ${color}28, ${color}0e)`,
          border: `1px solid ${color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color,
        }}>
          {icon}
        </div>

        {/* Label */}
        <span style={{
          fontSize: 11, fontWeight: 700, fontFamily: 'var(--font-display)',
          color: 'var(--text-primary)', letterSpacing: '0.07em', textTransform: 'uppercase',
          flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {label}
        </span>

        {/* Node ID — shrinks to give delete button room */}
        <span style={{
          fontSize: 9, color: 'var(--text-disabled)', fontFamily: 'var(--font-mono)',
          flexShrink: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis',
          whiteSpace: 'nowrap', maxWidth: hovered ? 52 : 80,
          transition: 'max-width 0.15s ease',
        }}>
          {id}
        </span>

        {/* Delete button — appears on hover, sits flush in header */}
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

      {/* ── Body ───────────────────────────────────────────── */}
      <div style={{
        padding: `10px ${padRight}px 13px ${padLeft}px`,
        display: 'flex', flexDirection: 'column', gap: 9,
      }}>
        {children}
      </div>

      {/* ── Handle connector labels ─────────────────────────
          Rendered OUTSIDE the body so they never push content.
          Positioned purely in absolute space on the card edges. */}

      {leftHandles.map((h, i, arr) => {
        const pct = arr.length === 1 ? 50 : (100 / (arr.length + 1)) * (i + 1)
        return (
          <React.Fragment key={`lbl-l-${h.id}`}>
            {h.label && (
              <span style={{
                position: 'absolute',
                left: padLeft,
                top: `${pct}%`,
                transform: 'translateY(-50%)',
                fontSize: 8,
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.05em',
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
                lineHeight: 1,
                // Make sure label only appears in handle zone (outside header)
                // by rendering it below the header (42px)
              }}>
                {h.label}
              </span>
            )}
            <Handle
              id={h.id}
              type={h.type}
              position={h.position}
              style={{
                top: `${pct}%`,
                background: color,
                borderColor: '#080808',
                ...h.style,
              }}
            />
          </React.Fragment>
        )
      })}

      {rightHandles.map((h, i, arr) => {
        const pct = arr.length === 1 ? 50 : (100 / (arr.length + 1)) * (i + 1)
        return (
          <React.Fragment key={`lbl-r-${h.id}`}>
            {h.label && (
              <span style={{
                position: 'absolute',
                right: padRight,
                top: `${pct}%`,
                transform: 'translateY(-50%)',
                fontSize: 8,
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.05em',
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
                lineHeight: 1,
                textAlign: 'right',
              }}>
                {h.label}
              </span>
            )}
            <Handle
              id={h.id}
              type={h.type}
              position={h.position}
              style={{
                top: `${pct}%`,
                background: color,
                borderColor: '#080808',
                ...h.style,
              }}
            />
          </React.Fragment>
        )
      })}

      {/* Top / Bottom handles (no label support needed for now) */}
      {handles
        .filter(h => h.position === Position.Top || h.position === Position.Bottom)
        .map((h) => (
          <Handle key={h.id} id={h.id} type={h.type} position={h.position}
            style={{ background: color, borderColor: '#080808', ...h.style }} />
        ))
      }
    </div>
  )
}

interface FieldProps { label: string; children: ReactNode }
export const NodeField: React.FC<FieldProps> = ({ label, children }) => (
  <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    <span style={{
      fontSize: 10, fontWeight: 600, letterSpacing: '0.07em',
      textTransform: 'uppercase', color: 'var(--text-muted)',
    }}>{label}</span>
    {children}
  </label>
)
