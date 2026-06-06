import { useState } from 'react'
import { Position } from 'reactflow'
import { BaseNode, NodeField } from './BaseNode'

interface NodeProps { id: string; data: Record<string, unknown> }

const GlobeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
)

const ShuffleIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/>
    <polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/>
    <line x1="4" y1="4" x2="9" y2="9"/>
  </svg>
)

const ZapIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
)

const MergeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>
    <path d="M6 21v-3a9 9 0 0 0 9 9"/><path d="M21 12a9 9 0 0 0-9-9"/>
    <path d="M6 9v3a9 9 0 0 0 9 9"/>
  </svg>
)

const PenIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
  </svg>
)

export const APINode = ({ id, data }: NodeProps) => {
  const [method, setMethod] = useState('GET')
  const [url, setUrl] = useState('')
  return (
    <BaseNode id={id} data={data} category="api" label="API Request" icon={<GlobeIcon />} width={252}
      handles={[
        { id: `${id}-body`,     type: 'target', position: Position.Left,  label: 'body' },
        { id: `${id}-headers`,  type: 'target', position: Position.Left,  label: 'headers' },
        { id: `${id}-response`, type: 'source', position: Position.Right, label: 'response' },
        { id: `${id}-status`,   type: 'source', position: Position.Right, label: 'status' },
      ]}
    >
      <NodeField label="Method">
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          <option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option><option>PATCH</option>
        </select>
      </NodeField>
      <NodeField label="URL">
        <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://api.example.com/…" />
      </NodeField>
    </BaseNode>
  )
}

export const TransformNode = ({ id, data }: NodeProps) => {
  const [op, setOp] = useState('json_parse')
  return (
    <BaseNode id={id} data={data} category="transform" label="Transform" icon={<ShuffleIcon />}
      handles={[
        { id: `${id}-in`,  type: 'target', position: Position.Left,  label: 'in' },
        { id: `${id}-out`, type: 'source', position: Position.Right, label: 'out' },
      ]}
    >
      <NodeField label="Operation">
        <select value={op} onChange={(e) => setOp(e.target.value)}>
          <option value="json_parse">JSON Parse</option>
          <option value="json_stringify">JSON Stringify</option>
          <option value="base64_encode">Base64 Encode</option>
          <option value="base64_decode">Base64 Decode</option>
          <option value="uppercase">Uppercase</option>
          <option value="lowercase">Lowercase</option>
          <option value="trim">Trim</option>
        </select>
      </NodeField>
    </BaseNode>
  )
}

export const FilterNode = ({ id, data }: NodeProps) => {
  const [condition, setCondition] = useState('')
  return (
    <BaseNode id={id} data={data} category="filter" label="Condition" icon={<ZapIcon />} width={230}
      handles={[
        { id: `${id}-in`,    type: 'target', position: Position.Left,  label: 'in' },
        { id: `${id}-true`,  type: 'source', position: Position.Right, label: 'true' },
        { id: `${id}-false`, type: 'source', position: Position.Right, label: 'false' },
      ]}
    >
      <NodeField label="Condition">
        <input type="text" value={condition} onChange={(e) => setCondition(e.target.value)} placeholder="e.g. value > 0" style={{ fontFamily: 'var(--font-mono)' }} />
      </NodeField>
    </BaseNode>
  )
}

export const MergeNode = ({ id, data }: NodeProps) => {
  const [strategy, setStrategy] = useState('concat')
  return (
    <BaseNode id={id} data={data} category="merge" label="Merge" icon={<MergeIcon />}
      handles={[
        { id: `${id}-a`,   type: 'target', position: Position.Left,  label: 'a' },
        { id: `${id}-b`,   type: 'target', position: Position.Left,  label: 'b' },
        { id: `${id}-out`, type: 'source', position: Position.Right, label: 'merged' },
      ]}
    >
      <NodeField label="Strategy">
        <select value={strategy} onChange={(e) => setStrategy(e.target.value)}>
          <option value="concat">Concatenate</option>
          <option value="object_merge">Object Merge</option>
          <option value="array_merge">Array Merge</option>
          <option value="zip">Zip</option>
        </select>
      </NodeField>
    </BaseNode>
  )
}

export const NoteNode = ({ id, data }: NodeProps) => {
  const [note, setNote] = useState('')
  const [color, setColor] = useState('#d4a017')
  const colors = ['#d4a017', '#9b59ff', '#a855f7', '#f472b6', '#818cf8', '#c084fc']
  return (
    <BaseNode id={id} data={data} category="llm" label="Note" icon={<PenIcon />} width={210} handles={[]}>
      <div style={{ display: 'flex', gap: 5, marginBottom: 4 }}>
        {colors.map(c => (
          <button key={c} onClick={() => setColor(c)} style={{
            width: 13, height: 13, borderRadius: '50%', background: c, border: 'none',
            cursor: 'pointer', outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: 2,
          }} />
        ))}
      </div>
      <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a comment…"
        rows={3} style={{
          resize: 'vertical', fontFamily: 'var(--font-body)', fontSize: 12, lineHeight: 1.5,
          borderLeft: `3px solid ${color}`, paddingLeft: 8,
          borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
        }} />
    </BaseNode>
  )
}
