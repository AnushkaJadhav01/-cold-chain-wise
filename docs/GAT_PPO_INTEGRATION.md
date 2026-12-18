# GAT-PPO inference prototype

## What is implemented

ColdChainWise contains an experimental Graph Attention Network (GAT) actor-critic
with a Proximal Policy Optimization (PPO)-trained policy. The training notebook
creates synthetic 10-node graph scenarios, trains the model, evaluates it on
unseen synthetic scenarios, and saves a PyTorch checkpoint.

The trained checkpoint is committed at
`backend/models/gat_ppo_coldchain.pt`. The Flask service loads it on startup
and exposes the following endpoints:

- `GET /gat-ppo/status` — reports whether the checkpoint loaded.
- `POST /gat-ppo/next-hop` — returns a model-selected next node and action
  probabilities for one state.

## Input contract

The inference endpoint expects JSON with:

- `node_features`: exactly 10 rows, each with
  `[x_normalized, y_normalized, risk_0_to_1, cold_hub_0_or_1]`.
- `edges`: undirected pairs of node indices, e.g. `[[0,1],[1,2]]`.
- `current_node`: current node index.
- `goal_node`: destination node index.
- `visited_nodes`: optional list of already visited node indices.

Coordinates, risk and cold-hub features must be in the range 0..1. The model
returns one next-hop choice; call it again with the updated current node and
visited-node list to obtain a subsequent decision.

## Deploy and verify

The backend dependency list includes PyTorch. The deployed service must be
rebuilt/restarted after the checkpoint and backend changes are on the deployment
branch. Check `GET /gat-ppo/status` after deployment. A 503 response means the
model service could not load the checkpoint or its runtime dependency.

## Experimental results and limitations

The notebook's recorded evaluation reports a 98% success rate over 200 unseen
synthetic scenarios, with a mean episode return of approximately 0.9896 and a
mean of 2.85 steps. These are results from the notebook's synthetic environment,
not from real shipment data.

This prototype does not yet demonstrate lower route cost, lower spoilage, or
better performance than Dijkstra or another baseline. The live dashboard's
telemetry and heuristic risk features are not automatically routed through this
model. The endpoint currently accepts a prepared 10-node graph only. Treat the
model as an experimental decision-policy prototype, not an operational dispatch
system, until real-data validation, baseline comparisons, and end-to-end UI
integration are completed.
