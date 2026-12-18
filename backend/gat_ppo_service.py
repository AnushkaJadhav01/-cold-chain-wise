"""Inference service for the experimental ColdChainWise GAT-PPO checkpoint.

The checkpoint is produced by notebooks/ColdChainWise_GAT_PPO_Training.ipynb.
It expects 10-node synthetic-style graphs with node features:
[x_normalized, y_normalized, risk_0_to_1, cold_hub_0_or_1].
"""
import os
from pathlib import Path

import torch
import torch.nn as nn
import torch.nn.functional as F


class GraphAttentionLayer(nn.Module):
    def __init__(self, in_dim, out_dim, dropout=0.1):
        super().__init__()
        self.W = nn.Linear(in_dim, out_dim, bias=False)
        self.a_src = nn.Parameter(torch.empty(out_dim))
        self.a_dst = nn.Parameter(torch.empty(out_dim))
        nn.init.xavier_uniform_(self.a_src.view(1, -1))
        nn.init.xavier_uniform_(self.a_dst.view(1, -1))
        self.dropout = nn.Dropout(dropout)

    def forward(self, x, adj):
        h = self.W(x)
        src = (h * self.a_src).sum(-1).unsqueeze(1)
        dst = (h * self.a_dst).sum(-1).unsqueeze(0)
        scores = F.leaky_relu(src + dst, 0.2).masked_fill(adj <= 0, -1e9)
        attention = self.dropout(F.softmax(scores, dim=1))
        return F.elu(attention @ h)


class GATActorCritic(nn.Module):
    def __init__(self, node_dim=4, hidden=64):
        super().__init__()
        self.gat1 = GraphAttentionLayer(node_dim, hidden)
        self.gat2 = GraphAttentionLayer(hidden, hidden)
        self.actor = nn.Sequential(
            nn.Linear(hidden * 3, hidden), nn.Tanh(), nn.Linear(hidden, 1)
        )
        self.critic = nn.Sequential(
            nn.Linear(hidden * 2, hidden), nn.Tanh(), nn.Linear(hidden, 1)
        )

    def forward(self, x, adj, current, goal, action_mask):
        h = self.gat2(self.gat1(x, adj), adj)
        current_embedding = h[current].expand_as(h)
        goal_embedding = h[goal].expand_as(h)
        logits = self.actor(
            torch.cat([h, current_embedding, goal_embedding], dim=-1)
        ).squeeze(-1)
        logits = logits.masked_fill(~action_mask, -1e9)
        value = self.critic(
            torch.cat([h[current], h[goal]], dim=-1)
        ).squeeze(-1)
        return logits, value


class GATPPOService:
    def __init__(self, checkpoint_path=None):
        default_path = Path(__file__).resolve().parent / "models" / "gat_ppo_coldchain.pt"
        self.checkpoint_path = Path(
            checkpoint_path or os.environ.get("GAT_PPO_CHECKPOINT", default_path)
        )
        self.model = None
        self.load_error = None
        self._load()

    @property
    def available(self):
        return self.model is not None

    def _load(self):
        if not self.checkpoint_path.is_file():
            self.load_error = f"Checkpoint not found: {self.checkpoint_path}"
            return
        try:
            # The training artifact contains only tensors and basic Python values.
            # weights_only=True avoids unpickling arbitrary checkpoint objects.
            payload = torch.load(
                self.checkpoint_path, map_location="cpu", weights_only=True
            )
            config = payload.get("model_config", {})
            self.model = GATActorCritic(
                node_dim=int(config.get("node_dim", 4)),
                hidden=int(config.get("hidden", 64)),
            )
            self.model.load_state_dict(payload["model_state_dict"])
            self.model.eval()
            self.load_error = None
        except Exception as exc:
            self.model = None
            self.load_error = f"Could not load GAT-PPO checkpoint: {exc}"

    def predict_next_hop(self, node_features, edges, current_node, goal_node, visited_nodes=None):
        if not self.available:
            raise RuntimeError(self.load_error or "GAT-PPO model is unavailable")

        if len(node_features) != 10:
            raise ValueError("This checkpoint was trained on 10-node graphs; provide exactly 10 nodes.")
        n = len(node_features)
        current = int(current_node)
        goal = int(goal_node)
        if not (0 <= current < n and 0 <= goal < n) or current == goal:
            raise ValueError("current_node and goal_node must be different valid node indices.")

        x = torch.tensor(node_features, dtype=torch.float32)
        if x.shape != (n, 4) or not torch.isfinite(x).all():
            raise ValueError("Each node must have four finite features: [x, y, risk, cold_hub].")
        if (x[:, :2] < 0).any() or (x[:, :2] > 1).any():
            raise ValueError("Normalized x/y coordinates must be between 0 and 1.")
        if (x[:, 2:] < 0).any() or (x[:, 2:] > 1).any():
            raise ValueError("Risk and cold_hub features must be between 0 and 1.")

        # Keep graph connectivity separate from GAT self-loops. Self-loops help
        # attention aggregation but must never be treated as valid route actions.
        edge_adj = torch.zeros((n, n), dtype=torch.float32)
        for edge in edges:
            if not isinstance(edge, (list, tuple)) or len(edge) != 2:
                raise ValueError("Each edge must be a pair [from, to].")
            a, b = int(edge[0]), int(edge[1])
            if a == b or not (0 <= a < n and 0 <= b < n):
                raise ValueError("Edges must connect two different valid node indices.")
            edge_adj[a, b] = edge_adj[b, a] = 1.0
        adj = edge_adj + torch.eye(n, dtype=torch.float32)

        visited = {int(v) for v in (visited_nodes or [])}
        if any(v < 0 or v >= n for v in visited):
            raise ValueError("visited_nodes contains an invalid node index.")
        visited.add(current)
        neighbours = torch.where(edge_adj[current] > 0)[0].tolist()
        valid = [j for j in neighbours if j not in visited or j == goal]
        if not valid:
            valid = neighbours
        if not valid:
            raise ValueError("The current node has no connected neighbours.")

        mask = torch.zeros(n, dtype=torch.bool)
        mask[valid] = True
        with torch.no_grad():
            logits, value = self.model(x, adj, current, goal, mask)
            probabilities = torch.softmax(logits, dim=0)
            next_node = int(torch.argmax(logits).item())

        return {
            "next_node": next_node,
            "action_probabilities": {
                str(i): round(float(probabilities[i]), 6) for i in valid
            },
            "state_value": round(float(value.item()), 6),
            "model": "GAT-PPO",
            "checkpoint": self.checkpoint_path.name,
            "prototype_scope": "10-node synthetic graph; experimental inference only",
        }
