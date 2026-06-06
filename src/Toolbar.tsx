import React from 'react'

interface DraggableNodeProps {
  type: string
  label: string
  icon: React.ReactNode
  color: string
  description: string
}

const DraggableNode: React.FC<DraggableNodeProps> = ({ type, label, icon, color, description }) => {
  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify({ nodeType: type }))
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div
      draggable
      onDragStart={onDragStart}
      title={description}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '8px 11px',
        borderRadius: 'var(--radius-md)',
        background: '#111111',
        border: '1px solid rgba(155,89,255,0.1)',
        cursor: 'grab', userSelect: 'none',
        transition: 'all 0.15s ease',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement
        el.style.background = `${color}12`
        el.style.borderColor = `${color}50`
        el.style.transform = 'translateX(2px)'
        el.style.boxShadow = `0 2px 12px rgba(0,0,0,0.5), 0 0 8px ${color}22`
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement
        el.style.background = '#111111'
        el.style.borderColor = 'rgba(155,89,255,0.1)'
        el.style.transform = ''
        el.style.boxShadow = ''
      }}
    >
      <div style={{
        width: 28, height: 28, borderRadius: 8, flexShrink: 0,
        background: `linear-gradient(135deg, ${color}28, ${color}0d)`,
        border: `1px solid ${color}44`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color,
      }}>
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{
          fontSize: 12, fontWeight: 600,
          fontFamily: 'var(--font-display)',
          color: 'var(--text-primary)',
          letterSpacing: '0.01em',
        }}>{label}</div>
        <div style={{
          fontSize: 9, color: 'var(--text-disabled)', marginTop: 1,
          fontFamily: 'var(--font-mono)',
        }}>{description}</div>
      </div>
    </div>
  )
}

// ── Neural icon (for LLM) ────────────────────────────────────────────────────
const NeuralSVG = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>
    <circle cx="12" cy="12" r="3"/>
    <line x1="12" y1="7" x2="12" y2="9"/>
    <line x1="12" y1="15" x2="10" y2="17.3"/>
    <line x1="12" y1="15" x2="14" y2="17.3"/>
  </svg>
)

const NODE_CONFIGS: DraggableNodeProps[] = [
  { type: 'customInput',  label: 'Input',     icon: '→',  color: '#a855f7', description: 'Pipeline entry' },
  { type: 'customOutput', label: 'Output',    icon: '←',  color: '#d4a017', description: 'Pipeline exit' },
  { type: 'llm',         label: 'LLM',       icon: <NeuralSVG />, color: '#d4a017', description: 'Language model' },
  { type: 'text',        label: 'Text',      icon: 'T',  color: '#c084fc', description: '{{variable}} template' },
  { type: 'api',         label: 'API',       icon: '⌁',  color: '#f472b6', description: 'HTTP request' },
  { type: 'transform',   label: 'Transform', icon: '⇄',  color: '#818cf8', description: 'Data transform' },
  { type: 'filter',      label: 'Condition', icon: '⚡', color: '#fb923c', description: 'Branch logic' },
  { type: 'merge',       label: 'Merge',     icon: '⊕',  color: '#e879f9', description: 'Combine streams' },
  { type: 'note',        label: 'Note',      icon: '✎',  color: '#d4a017', description: 'Comment / doc' },
]

export const PipelineToolbar: React.FC = () => (
  <div style={{
    width: 210, height: '100%', flexShrink: 0,
    background: 'linear-gradient(180deg, #0d0d0d 0%, #0b0a12 100%)',
    borderRight: '1px solid rgba(155,89,255,0.12)',
    display: 'flex', flexDirection: 'column', overflow: 'hidden',
  }}>
    {/* ── Section header ── */}
    <div style={{
      padding: '14px 14px 10px',
      borderBottom: '1px solid rgba(155,89,255,0.08)',
    }}>
      <div style={{
        fontSize: 9, fontWeight: 700, letterSpacing: '0.12em',
        textTransform: 'uppercase', fontFamily: 'var(--font-mono)',
        color: 'rgba(155,89,255,0.5)',
      }}>Node Palette</div>
    </div>

    {/* ── Node list ── */}
    <div style={{ padding: '10px 8px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
      {NODE_CONFIGS.map((cfg) => (
        <DraggableNode key={cfg.type} {...cfg} />
      ))}
    </div>

    {/* ── Footer ── */}
    <div style={{
      padding: '10px 14px',
      borderTop: '1px solid rgba(155,89,255,0.07)',
      fontSize: 9, fontFamily: 'var(--font-mono)',
      color: 'rgba(155,89,255,0.25)',
      lineHeight: 1.6,
    }}>
      Drag to canvas · Nodes are permanent
    </div>
  </div>
)
