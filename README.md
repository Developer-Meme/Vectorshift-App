# VectorShift Pipeline Builder

> **Built by [VectorShift](https://vectorshift.ai) × Victor Meme**  
> A visual AI pipeline builder — drag, connect, and run intelligent workflows without writing a line of AI code.

---

## What Is This?

This is a full-stack **visual pipeline builder** that lets users construct AI workflows by dragging nodes onto a canvas and connecting them with edges. Think of it like a visual programming environment where each node represents a step in an AI process — an LLM call, a data transformation, an API request — and the edges between them define how data flows.

Built with **Vite + TypeScript + React** on the frontend and **Python + FastAPI** on the backend, this project was developed as part of the VectorShift frontend technical assessment.

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | Vite, React 18, TypeScript          |
| Canvas    | ReactFlow                           |
| State     | Zustand                             |
| Fonts     | Syne, DM Sans, JetBrains Mono       |
| Backend   | Python, FastAPI, Uvicorn            |
| Styling   | Pure CSS-in-JS (no Tailwind/styled) |

---

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.10+

### Frontend

```bash
cd vectorshift-app
npm install
npm run dev
# Runs at http://localhost:3000
```

### Backend

```bash
cd vectorshift-app/backend
pip install -r requirements.txt
uvicorn main:app --reload
# Runs at http://127.0.0.1:8000
```

Once both are running, open `http://localhost:3000` in your browser.

---

## Project Structure

```
vectorshift-app/
├── src/
│   ├── nodes/
│   │   ├── BaseNode.tsx        # Core abstraction — all nodes extend this
│   │   ├── InputNode.tsx       # Pipeline entry point
│   │   ├── OutputNode.tsx      # Pipeline exit point
│   │   ├── LLMNode.tsx         # Language model node with drag-to-set temperature
│   │   ├── TextNode.tsx        # Auto-resizing text template with {{variable}} handles
│   │   ├── CustomNodes.tsx     # 5 additional nodes: API, Transform, Condition, Merge, Note
│   │   └── index.ts            # Barrel exports
│   ├── App.tsx                 # Root layout — header, sidebar, canvas, submit bar
│   ├── PipelineUI.tsx          # ReactFlow canvas with drag-and-drop
│   ├── Toolbar.tsx             # Left sidebar with draggable node palette
│   ├── SubmitButton.tsx        # Submit bar + result modal
│   ├── store.ts                # Zustand global state (nodes, edges, actions)
│   ├── main.tsx                # React entry point
│   └── index.css               # Global design tokens and ReactFlow overrides
├── backend/
│   ├── main.py                 # FastAPI server with /pipelines/parse endpoint
│   └── requirements.txt
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## How It Works

### The Canvas

The main workspace is powered by **ReactFlow** — an open-source library for building node-based editors. ReactFlow manages the rendering of nodes and edges, pan/zoom, selection, and connection logic.

State (which nodes exist, where they are, how they're connected) lives in a **Zustand** store (`store.ts`). ReactFlow reads from this store and writes back to it via the `onNodesChange`, `onEdgesChange`, and `onConnect` callbacks.

When a user drags a node from the sidebar and drops it on the canvas, the `onDrop` handler in `PipelineUI.tsx` reads the node type from the drag event, generates a unique ID, and adds it to the store. ReactFlow then renders it automatically.

### Deleting Nodes

There are three ways to delete a selected node:
- Press the **`Delete`** key
- Press the **`Backspace`** key  
- Hover over any node and click the **trash icon** in its header

---

## Part 1 — Node Abstraction

### The Problem

All four original node types (Input, Output, LLM, Text) shared a large amount of repeated code: the card shell, the header layout, handle rendering, hover states, the delete button. Duplicating this across files makes it painful to change anything globally.

### The Solution: `BaseNode`

`BaseNode.tsx` is a single shared React component that all nodes are built on. It accepts a declarative config and renders everything consistently:

```tsx
<BaseNode
  id={id}
  data={data}
  category="transform"         // drives the accent color
  label="My Node"
  icon={<MyIcon />}
  width={240}
  handles={[
    { id: `${id}-in`,  type: 'target', position: Position.Left,  label: 'input'  },
    { id: `${id}-out`, type: 'source', position: Position.Right, label: 'output' },
  ]}
>
  <NodeField label="Option">
    <select>...</select>
  </NodeField>
</BaseNode>
```

`BaseNode` internally handles:
- The card shell (background, border, radius, shadow)
- The colored accent bar across the top
- The header row (icon badge, label, node ID, delete button)
- Correct padding so body content never overlaps the handle dots
- Handle rendering with evenly-spaced positioning
- Hover glow and selected-state gold ring
- The trash icon delete button (appears on hover)

**Category colors** are declared in a single `CATEGORY_META` map — changing a color for all nodes of a type is a one-line edit.

### The 9 Node Types

| Node       | Category  | Color     | Description                              |
|------------|-----------|-----------|------------------------------------------|
| Input      | input     | Purple    | Where data enters the pipeline           |
| Output     | output    | Gold      | Where results exit the pipeline          |
| LLM        | llm       | Gold      | Calls a language model with drag temp    |
| Text       | text      | Lavender  | Text template with `{{variable}}` inputs |
| API        | api       | Pink      | Makes HTTP requests (GET/POST/etc.)      |
| Transform  | transform | Indigo    | Converts data formats                    |
| Condition  | filter    | Orange    | Branches flow on a true/false condition  |
| Merge      | merge     | Fuchsia   | Combines two data streams into one       |
| Note       | note      | Gold      | Non-connected comment/annotation node    |

To register a new node after creating it:
1. Add it to `NODE_TYPES` in `PipelineUI.tsx`
2. Add it to `NODE_CONFIGS` in `Toolbar.tsx`
3. Export it from `nodes/index.ts`

---

## Part 2 — Design System

The visual theme is built entirely with CSS custom properties defined in `index.css` — no Tailwind, no styled-components.

### Color Palette

| Token              | Value       | Usage                          |
|--------------------|-------------|--------------------------------|
| `--bg-void`        | `#080808`   | Canvas and deepest backgrounds |
| `--bg-card`        | `#151515`   | Node card backgrounds          |
| `--accent`         | `#9b59ff`   | Royal purple — borders, dots   |
| `--gold`           | `#d4a017`   | Gold — output, LLM, selection  |
| `--gold-bright`    | `#f5c842`   | Bright gold for hover states   |
| `--text-primary`   | `#ede8ff`   | Main readable text             |
| `--text-muted`     | `#5c4d80`   | Labels and secondary text      |

### Typography

- **Syne** — display font for node labels, headers, buttons (geometric, modern)
- **DM Sans** — body font for form inputs and prose (clean, legible)
- **JetBrains Mono** — monospace for node IDs, variable names, code content

### ReactFlow Customization

All ReactFlow default styles are overridden in `index.css`:
- Edges render in **purple** (`rgba(155,89,255,0.5)`), turn **gold** when selected
- Handles are colored per-node-category and scale up on hover
- Selected nodes get a **gold glow ring** (`box-shadow: 0 0 0 2px var(--gold)`)
- The minimap, controls panel, and connection lines all match the dark theme
- Dot-grid background uses subtle purple dots

---

## Part 3 — Smart Text Node

The Text node has two behaviors beyond a basic input:

### Auto-Resize

As the user types, both the **width** and **height** of the node update automatically:

- **Height**: the `<textarea>` element's `scrollHeight` is measured after each keystroke. The element is first reset to `height: auto`, then set to its actual scroll height. This causes the node card to grow vertically.
- **Width**: the longest line in the current text is measured (character count × ~7.4px per character + padding). The result is clamped between 240px and 500px, and React state drives the node's `width` style. A CSS transition makes this animate smoothly.

### Dynamic `{{variable}}` Handles

When the user types something like `{{user_query}}` or `{{ system_prompt }}` in the text area, the node automatically generates a new **target Handle** on its left edge for that variable.

The detection uses a regex:
```ts
/\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g
```

This matches only **valid JavaScript identifier names** — so `{{123abc}}` or `{{hello world}}` are ignored. Duplicate variable names produce only one handle. The handles are evenly distributed down the left edge using percentage-based positioning.

Below the textarea, **variable chips** render in lavender to show which variables are currently detected.

---

## Part 4 — Backend Integration

### Frontend → Backend

When the user clicks **▶ Run Pipeline**, `SubmitButton.tsx`:

1. Reads `nodes` and `edges` from the Zustand store
2. Serializes them as JSON in a `FormData` object
3. POSTs to `http://127.0.0.1:8000/pipelines/parse`
4. Shows a loading spinner while waiting
5. On success, displays a modal with the results
6. On failure, shows an inline error message

### Backend Endpoint

`/pipelines/parse` (POST) in `backend/main.py`:

```python
@app.post("/pipelines/parse")
def parse_pipeline(pipeline: str = Form(...)):
    data = json.loads(pipeline)
    nodes = data.get("nodes", [])
    edges = data.get("edges", [])
    return {
        "num_nodes": len(nodes),
        "num_edges": len(edges),
        "is_dag":    is_dag(nodes, edges),
    }
```

### DAG Detection

The backend checks whether the pipeline forms a **Directed Acyclic Graph** (DAG) — meaning data flows in one direction with no cycles. A cyclic pipeline can't execute because nodes would depend on their own future output.

The algorithm used is **Kahn's algorithm** (BFS-based topological sort), which runs in O(V + E) time:

1. Build an adjacency list from the edges
2. Calculate the **in-degree** (number of incoming edges) for every node
3. Start a queue with all nodes that have in-degree 0 (no dependencies)
4. Process each node: decrement the in-degree of its neighbors; if any reach 0, enqueue them
5. If the number of processed nodes equals the total node count → **no cycles → is a DAG**
6. If some nodes were never processed → they are part of a cycle → **not a DAG**

### Result Modal

The frontend displays the response in a styled modal:
- **Node count** and **Edge count** in stat cards
- A green ✓ panel for valid DAGs: *"No cycles detected — pipeline can execute."*
- A red ✗ panel for invalid graphs: *"Cycles detected — pipeline cannot execute."*

---

## Keyboard Shortcuts

| Action              | Shortcut               |
|---------------------|------------------------|
| Delete selected node | `Delete` or `Backspace` |
| Delete via UI       | Hover node → click 🗑   |
| Pan canvas          | Click + drag            |
| Zoom                | Scroll wheel            |
| Multi-select        | Shift + click           |
| Fit view            | Controls panel          |

---

## Contributing / Extending

### Adding a New Node

```tsx
// src/nodes/MyCustomNode.tsx
import { Position } from 'reactflow'
import { BaseNode, NodeField } from './BaseNode'

interface Props { id: string; data: Record<string, unknown> }

export const MyCustomNode = ({ id, data }: Props) => (
  <BaseNode
    id={id} data={data}
    category="transform"
    label="My Node"
    icon="⚙"
    width={240}
    handles={[
      { id: `${id}-in`,  type: 'target', position: Position.Left,  label: 'in'  },
      { id: `${id}-out`, type: 'source', position: Position.Right, label: 'out' },
    ]}
  >
    <NodeField label="Setting">
      <input type="text" placeholder="value" />
    </NodeField>
  </BaseNode>
)
```

Then:
- Export from `src/nodes/index.ts`
- Add to `NODE_TYPES` in `PipelineUI.tsx`
- Add to `NODE_CONFIGS` array in `Toolbar.tsx`

### Available Categories

`input` · `output` · `llm` · `text` · `api` · `transform` · `filter` · `merge` · `split`

Each maps to a distinct color in `BaseNode.tsx`'s `CATEGORY_META` object.

---

## License

MIT — built openly, use freely.

---

*Built with ❤️ by VectorShift × Victor Meme*
