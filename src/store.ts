import { create } from 'zustand'
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type Connection,
} from 'reactflow'

interface NodeIDs {
  [key: string]: number
}

interface StoreState {
  nodes: Node[]
  edges: Edge[]
  nodeIDs: NodeIDs
  getNodeID: (type: string) => string
  addNode: (node: Node) => void
  onNodesChange: OnNodesChange
  onEdgesChange: OnEdgesChange
  onConnect: OnConnect
  updateNodeField: (nodeId: string, fieldName: string, fieldValue: unknown) => void
}

export const useStore = create<StoreState>((set, get) => ({
  nodes: [],
  edges: [],
  nodeIDs: {},

  getNodeID: (type: string) => {
    const newIDs = { ...get().nodeIDs }
    if (newIDs[type] === undefined) newIDs[type] = 0
    newIDs[type] += 1
    set({ nodeIDs: newIDs })
    return `${type}-${newIDs[type]}`
  },

  addNode: (node: Node) => {
    set({ nodes: [...get().nodes, node] })
  },

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) })
  },

  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges) })
  },

  onConnect: (connection: Connection) => {
    set({
      edges: addEdge(
        {
          ...connection,
          type: 'smoothstep',
          animated: true,
          markerEnd: { type: MarkerType.ArrowClosed, height: 16, width: 16, color: '#00d4ff' },
          style: { stroke: 'rgba(0,212,255,0.5)', strokeWidth: 1.5 },
        },
        get().edges
      ),
    })
  },

  updateNodeField: (nodeId: string, fieldName: string, fieldValue: unknown) => {
    set({
      nodes: get().nodes.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...node.data, [fieldName]: fieldValue } }
        }
        return node
      }),
    })
  },
}))
