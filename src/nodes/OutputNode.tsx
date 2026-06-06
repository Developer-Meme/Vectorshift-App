import { useState } from 'react'
import { Position } from 'reactflow'
import { BaseNode, NodeField } from './BaseNode'

const ArrowLeftIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5M12 19l-7-7 7-7"/>
  </svg>
)

interface OutputNodeProps { id: string; data: { outputName?: string; outputType?: string } }

export const OutputNode = ({ id, data }: OutputNodeProps) => {
  const [currName, setCurrName] = useState(data?.outputName || id.replace('customOutput-', 'output_'))
  const [outputType, setOutputType] = useState(data?.outputType || 'Text')

  return (
    <BaseNode id={id} data={data} category="output" label="Output" icon={<ArrowLeftIcon />}
      handles={[{ id: `${id}-value`, type: 'target', position: Position.Left, label: 'in' }]}
    >
      <NodeField label="Name">
        <input type="text" value={currName} onChange={(e) => setCurrName(e.target.value)} placeholder="output_name" />
      </NodeField>
      <NodeField label="Type">
        <select value={outputType} onChange={(e) => setOutputType(e.target.value)}>
          <option value="Text">Text</option>
          <option value="Image">Image</option>
          <option value="File">File</option>
          <option value="JSON">JSON</option>
        </select>
      </NodeField>
    </BaseNode>
  )
}
