import { useState, useRef, useCallback } from 'react'
import ReactFlow, { Controls, Background, MiniMap, BackgroundVariant } from 'reactflow'
import { useStore } from './store'
import { shallow } from 'zustand/shallow'
import {
  InputNode, OutputNode, LLMNode, TextNode,
  APINode, TransformNode, FilterNode, MergeNode, NoteNode
} from './nodes'
import 'reactflow/dist/style.css'

const NODE_TYPES = {
  customInput:  InputNode,
  customOutput: OutputNode,
  llm:          LLMNode,
  text:         TextNode,
  api:          APINode,
  transform:    TransformNode,
  filter:       FilterNode,
  merge:        MergeNode,
  note:         NoteNode,
}

const proOptions = { hideAttribution: true }
const GRID = 20

const selector = (state: ReturnType<typeof useStore.getState>) => ({
  nodes:         state.nodes,
  edges:         state.edges,
  getNodeID:     state.getNodeID,
  addNode:       state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect:     state.onConnect,
})

export const PipelineUI = () => {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [rfInstance, setRfInstance] = useState<ReturnType<typeof useStore.getState> | null>(null)
  const { nodes, edges, getNodeID, addNode, onNodesChange, onEdgesChange, onConnect } =
    useStore(selector, shallow)

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      if (!wrapperRef.current || !rfInstance) return

      const bounds = wrapperRef.current.getBoundingClientRect()
      const raw = event.dataTransfer.getData('application/reactflow')
      if (!raw) return

      const { nodeType } = JSON.parse(raw)
      if (!nodeType) return

      // @ts-expect-error reactflow instance
      const position = rfInstance.project({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      })

      const nodeID = getNodeID(nodeType)
      addNode({ id: nodeID, type: nodeType, position, data: { id: nodeID, nodeType } })
    },
    [rfInstance, getNodeID, addNode]
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const nodeCount = nodes.length
  const edgeCount = edges.length

  return (
    <div style={{ flex: 1, position: 'relative' }} ref={wrapperRef}>
      {/* Empty state */}
      {nodeCount === 0 && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 10,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          pointerEvents: 'none',
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: 20, marginBottom: 20,
            background: 'linear-gradient(135deg, rgba(155,89,255,0.1), rgba(212,160,23,0.05))',
            border: '1px solid rgba(155,89,255,0.18)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, opacity: 0.45,
          }}>⬡</div>
          <div style={{
            fontSize: 14, color: 'rgba(155,89,255,0.55)', fontWeight: 600,
            fontFamily: 'var(--font-display)', letterSpacing: '0.03em',
          }}>Drop nodes to build your pipeline</div>
          <div style={{ fontSize: 11, color: 'var(--text-disabled)', marginTop: 6 }}>
            Select a node then press Del or ⌫ to remove it
          </div>
        </div>
      )}

      {/* Stats pill */}
      {nodeCount > 0 && (
        <div style={{
          position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
          zIndex: 10, display: 'flex', gap: 10, alignItems: 'center',
          background: 'rgba(12,10,20,0.92)',
          border: '1px solid rgba(155,89,255,0.18)',
          borderRadius: 20, padding: '5px 14px',
          fontSize: 11, color: 'var(--text-secondary)',
          fontFamily: 'var(--font-mono)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 16px rgba(0,0,0,0.6)',
        }}>
          <span style={{ color: '#a855f7', fontSize: 8 }}>◆</span>
          <span>{nodeCount} node{nodeCount !== 1 ? 's' : ''}</span>
          <span style={{ color: 'rgba(155,89,255,0.25)' }}>│</span>
          <span>{edgeCount} edge{edgeCount !== 1 ? 's' : ''}</span>
          <span style={{ color: '#a855f7', fontSize: 8 }}>◆</span>
        </div>
      )}

      {/* Watermark */}
      <div style={{
        position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)',
        zIndex: 10, pointerEvents: 'none',
        display: 'flex', alignItems: 'center', gap: 6,
        fontSize: 9, fontFamily: 'var(--font-mono)',
        color: 'rgba(155,89,255,0.22)',
        letterSpacing: '0.1em', whiteSpace: 'nowrap',
      }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 14, height: 14, borderRadius: 3,
          background: 'rgba(155,89,255,0.12)',
          border: '1px solid rgba(155,89,255,0.2)',
          fontSize: 8, color: 'rgba(212,160,23,0.5)',
        }}>V</span>
        BUILT BY VECTORSHIFT × VICTOR MEME
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        // @ts-expect-error reactflow instance type
        onInit={setRfInstance}
        nodeTypes={NODE_TYPES}
        proOptions={proOptions}
        snapGrid={[GRID, GRID]}
        snapToGrid
        connectionLineType="smoothstep"
        fitView
        // Enable Delete AND Backspace for deletion
        deleteKeyCode={['Delete', 'Backspace']}
        style={{ background: 'var(--bg-void)' }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={GRID}
          size={1}
          color="rgba(155,89,255,0.07)"
        />
        <Controls />
        <MiniMap
          nodeColor={(n) => {
            const map: Record<string, string> = {
              customInput: '#a855f7', customOutput: '#d4a017',
              llm: '#d4a017', text: '#c084fc', api: '#f472b6',
              transform: '#818cf8', filter: '#fb923c',
              merge: '#e879f9', note: '#d4a017',
            }
            return map[n.type || ''] || '#5c4d80'
          }}
          maskColor="rgba(8,8,8,0.78)"
          style={{ bottom: 56 }}
        />
      </ReactFlow>
    </div>
  )
}
