import { useState } from 'react'
import { Position } from 'reactflow'
import { BaseNode, NodeField } from './BaseNode'

const ArrowRightIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7"/>
  </svg>
)

interface InputNodeProps { id: string; data: { inputName?: string; inputType?: string } }

export const InputNode = ({ id, data }: InputNodeProps) => {
  const [currName, setCurrName] = useState(data?.inputName || id.replace('customInput-', 'input_'))
  const [inputType, setInputType] = useState(data?.inputType || 'Text')

  return (
    <BaseNode id={id} data={data} category="input" label="Input" icon={<ArrowRightIcon />}
      handles={[{ id: `${id}-value`, type: 'source', position: Position.Right, label: 'out' }]}
    >
      <NodeField label="Name">
        <input type="text" value={currName} onChange={(e) => setCurrName(e.target.value)} placeholder="input_name" />
      </NodeField>
      <NodeField label="Type">
        <select value={inputType} onChange={(e) => setInputType(e.target.value)}>
          <option value="Text">Text</option>
          <option value="File">File</option>
          <option value="Number">Number</option>
          <option value="Boolean">Boolean</option>
          <option value="JSON">JSON</option>
        </select>
      </NodeField>
    </BaseNode>
  )
}
