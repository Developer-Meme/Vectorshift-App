import { useState } from 'react'
import { useStore } from './store'
import { shallow } from 'zustand/shallow'

interface PipelineResult {
  num_nodes: number
  num_edges: number
  is_dag: boolean
}

interface ResultModalProps {
  result: PipelineResult
  onClose: () => void
}

const ResultModal: React.FC<ResultModalProps> = ({ result, onClose }) => {
  const { num_nodes, num_edges, is_dag } = result

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(8,11,18,0.85)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-xl)',
          padding: '32px 36px',
          minWidth: 360,
          boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)',
          animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <style>{`
          @keyframes slideUp {
            from { opacity: 0; transform: translateY(16px) scale(0.97); }
            to   { opacity: 1; transform: translateY(0) scale(1); }
          }
        `}</style>

        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
            Pipeline Analysis
          </div>
          <h2 style={{
            fontSize: 22, fontFamily: 'var(--font-display)',
            fontWeight: 700, color: 'var(--text-primary)',
            letterSpacing: '-0.02em',
          }}>
            Pipeline Parsed
          </h2>
        </div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          <StatCard label="Nodes" value={num_nodes} color="#3b82f6" icon="⬡" />
          <StatCard label="Edges" value={num_edges} color="#8b5cf6" icon="⇢" />
        </div>

        {/* DAG status */}
        <div style={{
          padding: '14px 16px',
          borderRadius: 'var(--radius-md)',
          background: is_dag ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
          border: `1px solid ${is_dag ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
          display: 'flex', alignItems: 'center', gap: 12,
          marginBottom: 24,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: is_dag ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18,
          }}>
            {is_dag ? '✓' : '✗'}
          </div>
          <div>
            <div style={{
              fontSize: 13, fontWeight: 600,
              color: is_dag ? '#10b981' : '#ef4444',
              fontFamily: 'var(--font-display)',
            }}>
              {is_dag ? 'Valid DAG' : 'Not a DAG'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
              {is_dag
                ? 'No cycles detected — pipeline can execute.'
                : 'Cycles detected — pipeline cannot execute.'}
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          style={{
            width: '100%', padding: '10px 0',
            background: 'linear-gradient(135deg, #00d4ff18, #0084ff18)',
            border: '1px solid rgba(0,212,255,0.3)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--accent)',
            fontSize: 13, fontWeight: 600,
            fontFamily: 'var(--font-display)',
            cursor: 'pointer', letterSpacing: '0.03em',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(0,212,255,0.15)'
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg, #00d4ff18, #0084ff18)'
          }}
        >
          Close
        </button>
      </div>
    </div>
  )
}

interface StatCardProps {
  label: string
  value: number
  color: string
  icon: string
}

const StatCard: React.FC<StatCardProps> = ({ label, value, color, icon }) => (
  <div style={{
    padding: '14px 16px',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center',
  }}>
    <div style={{ fontSize: 20, marginBottom: 6, color }}>{icon}</div>
    <div style={{
      fontSize: 28, fontWeight: 700,
      fontFamily: 'var(--font-display)',
      color: 'var(--text-primary)',
      letterSpacing: '-0.03em',
    }}>{value}</div>
    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
      {label}
    </div>
  </div>
)

// ─── Main SubmitButton ────────────────────────────────────────────────────────

const selector = (state: ReturnType<typeof useStore.getState>) => ({
  nodes: state.nodes,
  edges: state.edges,
})

export const SubmitButton: React.FC = () => {
  const { nodes, edges } = useStore(selector, shallow)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<PipelineResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    if (nodes.length === 0) {
      setError('Add at least one node to submit.')
      setTimeout(() => setError(null), 3000)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('pipeline', JSON.stringify({ nodes, edges }))

      const res = await fetch('http://127.0.0.1:8000/pipelines/parse', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const data: PipelineResult = await res.json()
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {result && <ResultModal result={result} onClose={() => setResult(null)} />}

      <div style={{
        padding: '12px 16px',
        background: 'var(--bg-panel)',
        borderTop: '1px solid var(--border-default)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 12,
      }}>
        {/* Error */}
        {error && (
          <div style={{
            flex: 1, fontSize: 12, color: '#ef4444',
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: 'var(--radius-sm)', padding: '6px 10px',
          }}>
            {error}
          </div>
        )}

        <div style={{ marginLeft: 'auto' }}>
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              padding: '9px 24px',
              background: loading
                ? 'rgba(0,212,255,0.08)'
                : 'linear-gradient(135deg, #00d4ff, #0084ff)',
              border: loading ? '1px solid rgba(0,212,255,0.3)' : 'none',
              borderRadius: 'var(--radius-md)',
              color: loading ? 'var(--accent)' : '#000',
              fontSize: 13, fontWeight: 700,
              fontFamily: 'var(--font-display)',
              cursor: loading ? 'default' : 'pointer',
              letterSpacing: '0.04em',
              display: 'flex', alignItems: 'center', gap: 8,
              transition: 'all 0.2s ease',
              boxShadow: loading ? 'none' : '0 4px 16px rgba(0,212,255,0.3)',
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(0,212,255,0.4)'
              }
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = ''
              ;(e.currentTarget as HTMLElement).style.boxShadow = loading ? 'none' : '0 4px 16px rgba(0,212,255,0.3)'
            }}
          >
            {loading ? (
              <>
                <span style={{
                  width: 14, height: 14, border: '2px solid rgba(0,212,255,0.3)',
                  borderTopColor: 'var(--accent)', borderRadius: '50%',
                  display: 'inline-block', animation: 'spin 0.8s linear infinite',
                }} />
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                Parsing…
              </>
            ) : (
              '▶ Run Pipeline'
            )}
          </button>
        </div>
      </div>
    </>
  )
}
