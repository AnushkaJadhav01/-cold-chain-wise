# GAT-PPO inference API

## Checkpoint
Put the actual trained checkpoint at `backend/models/gat_ppo_coldchain.pt`.
Do not create a placeholder checkpoint. Configure `GAT_PPO_CHECKPOINT` if storing
the model elsewhere. The service loads weights on CPU at backend startup.

## Check status
`GET /gat-ppo/status`

Returns whether the checkpoint loaded. HTTP 503 means the checkpoint or PyTorch
runtime is unavailable.

## Request one next-hop decision
`POST /gat-ppo/next-hop` with JSON:

```json
{
  "node_features": [
    [0.10, 0.20, 0.35, 0.0],
    [0.20, 0.35, 0.40, 1.0],
    [0.35, 0.40, 0.25, 0.0],
    [0.45, 0.55, 0.60, 0.0],
    [0.55, 0.60, 0.30, 1.0],
    [0.65, 0.70, 0.50, 0.0],
    [0.75, 0.80, 0.20, 0.0],
    [0.85, 0.75, 0.45, 1.0],
    [0.90, 0.90, 0.30, 0.0],
    [0.95, 0.95, 0.15, 0.0]
  ],
  "edges": [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9]],
  "current_node": 0,
  "goal_node": 9,
  "visited_nodes": [0]
}
```

Node feature order must be `[x_normalized, y_normalized, risk_0_to_1, cold_hub_0_or_1]`.
This first checkpoint supports exactly 10 nodes. Edges are undirected pairs of node
indices. Call the endpoint again after each hop, passing the updated current node and
visited-node list, until the goal is reached.

**Scope limitation:** this is an experimental policy trained on synthetic graphs.
It does not yet accept raw GPS/telemetry shipments, calculate route cost, or establish
that it outperforms Dijkstra or the existing heuristic. Do not use it for operational
dispatch without further validation.
