from fastapi import FastAPI, Form
from fastapi.middleware.cors import CORSMiddleware
from typing import Any
import json
from collections import defaultdict, deque

app = FastAPI(title="VectorShift Pipeline API")

# Allow requests from the frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"Ping": "Pong"}


def is_dag(nodes: list[dict[str, Any]], edges: list[dict[str, Any]]) -> bool:
    """
    Detect if the graph is a Directed Acyclic Graph using
    Kahn's algorithm (topological sort via BFS).
    Returns True if it is a DAG (no cycles), False otherwise.
    """
    if not nodes:
        return True

    node_ids = {n["id"] for n in nodes}

    # Build adjacency list and in-degree map
    adj: dict[str, list[str]] = defaultdict(list)
    in_degree: dict[str, int] = {nid: 0 for nid in node_ids}

    for edge in edges:
        src = edge.get("source")
        tgt = edge.get("target")
        # Only count edges between nodes that actually exist in the graph
        if src in node_ids and tgt in node_ids:
            adj[src].append(tgt)
            in_degree[tgt] += 1

    # Start with all nodes that have in-degree 0
    queue: deque[str] = deque([nid for nid, deg in in_degree.items() if deg == 0])
    visited = 0

    while queue:
        node = queue.popleft()
        visited += 1
        for neighbor in adj[node]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    # If we visited all nodes, there are no cycles → it's a DAG
    return visited == len(node_ids)


@app.post("/pipelines/parse")
def parse_pipeline(pipeline: str = Form(...)):
    """
    Accepts a JSON-encoded pipeline with 'nodes' and 'edges'.
    Returns the number of nodes, edges, and whether the graph is a DAG.
    """
    data = json.loads(pipeline)
    nodes: list[dict[str, Any]] = data.get("nodes", [])
    edges: list[dict[str, Any]] = data.get("edges", [])

    num_nodes = len(nodes)
    num_edges = len(edges)
    dag = is_dag(nodes, edges)

    return {
        "num_nodes": num_nodes,
        "num_edges": num_edges,
        "is_dag": dag,
    }
