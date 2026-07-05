<div align="center">

# 🚛 Cold Chain Wise

### AI-Powered Decision Intelligence Platform for Cold Chain Logistics

**GAT-RL Engine · Real-Time Risk Diagnostics · Gemini-Native Reasoning**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Online-2ea44f?style=for-the-badge&logo=render&logoColor=white)](https://cold-chain-wise-1.onrender.com)
[![React](https://img.shields.io/badge/React-18-149eca?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-Build-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Gemini](https://img.shields.io/badge/Google_Gemini-1.5_Flash-4285F4?style=for-the-badge&logo=googlecloud&logoColor=white)](https://ai.google.dev)
[![Flask](https://img.shields.io/badge/Flask-Backend-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](#license)

[Live Prototype](https://cold-chain-wise-1.onrender.com) · [Features](#-key-features) · [Architecture](#-system-architecture) · [Tech Stack](#-technology-stack) · [Getting Started](#-getting-started) · [Roadmap](#-roadmap--future-architecture)

</div>

<br>

<div align="center">
<img src="https://github.com/AnushkaJadhav01/-cold-chain-wise/raw/main/hero_illustration_1774798568807.png" alt="Cold Chain Wise Dashboard" width="85%">
</div>

<br>

---

## 📌 Overview

**Cold Chain Wise** (engine name: **GAT-RL**) is an AI-driven logistics decision-intelligence platform built to eliminate vaccine and food spoilage across cold chain networks through real-time autonomous diagnostics, predictive risk modeling, and Gemini-powered reasoning.

Cold chains are one of the most fragile parts of global logistics — a single compressor failure, a two-hour delay, or an unmonitored temperature drift can spoil a shipment worth tens of thousands of dollars, or worse, compromise vaccine efficacy. Cold Chain Wise treats this as a **decision problem, not just a monitoring problem**: instead of only reporting that a shipment is at risk, it reasons about *why*, quantifies *how much*, and recommends *what to do next* — in natural language, in real time.

This is not a static monitoring dashboard. It is a decision-support system where an AI agent actively watches every shipment in the simulation, triggers itself when risk crosses a threshold, and produces human-readable diagnostic reasoning grounded in the underlying telemetry.

> **Why this matters:** A mid-sized cold chain fleet operating without predictive intelligence loses an estimated 5% of shipment value annually to spoilage. Cold Chain Wise's modeling shows this can be cut dramatically through earlier detection and automated rerouting — see [Business Impact](#-quantified-business-impact) below.

<br>

---

## ✨ Key Features

<table>
<tr>
<td width="50%">

### 🧠 Autonomous AI Diagnostic Agent
Real-time reasoning engine powered by Google Gemini 1.5 Flash. Continuously evaluates shipment risk and auto-triggers full diagnostics the moment risk exceeds **85%**, without requiring a human to ask.

</td>
<td width="50%">

### 🎛️ What-If Simulator (Digital Twin)
Interactive sliders let operators simulate hypothetical transit conditions — delay duration, temperature deviation, distance remaining — and receive an instant, model-backed risk score before committing to a routing decision.

</td>
</tr>
<tr>
<td width="50%">

### 🌡️ Live Telemetry Simulation
Real-time tracking of temperature, humidity, and transit progress across simulated global shipment routes, rendered on an interactive map layer.

</td>
<td width="50%">

### 🔀 Dynamic Rerouting Recommendations
When a shipment is flagged as high-risk, the agent identifies the nearest Tier-1 cold storage hub and produces an emergency reroute recommendation with an estimated time of arrival.

</td>
</tr>
<tr>
<td width="50%">

### 🩺 Deep Equipment Diagnostics
Goes beyond ambient temperature — evaluates compressor efficiency, backup power status, and cargo integrity signals to build a fuller picture of shipment health.

</td>
<td width="50%">

### 🔐 Secure Authentication
Firebase-backed email/password authentication with session handling, plus a developer bypass mode for fast local testing and demos.

</td>
</tr>
<tr>
<td width="50%">

### 📊 Predictive Spoilage Modeling
A risk-scoring engine that estimates spoilage probability from live and simulated telemetry inputs, forming the basis for every alert and recommendation the platform surfaces.

</td>
<td width="50%">

### 🖥️ Premium Streaming UI
Sequentially animated diagnostic steps (built with Framer Motion) that make the AI's reasoning process visible as it happens, instead of dumping a result all at once.

</td>
</tr>
</table>

<br>

---

## 🧠 The AI Agent: How Reasoning Actually Happens

At the core of Cold Chain Wise is an **autonomous diagnostic agent** — not a chatbot bolted onto a dashboard, but a background process that watches every active shipment.

**How it behaves:**

1. **Continuous evaluation** — every simulated shipment is scored against a spoilage-risk model on an ongoing basis.
2. **Auto-triggering** — if a shipment's computed risk exceeds the **85% threshold**, the agent activates without a human prompting it.
3. **Multi-signal diagnosis** — it pulls together temperature/humidity telemetry, compressor health, backup power state, and cargo integrity signals into a single diagnostic pass.
4. **Gemini-generated reasoning** — the diagnostic output is passed to **Google Gemini 1.5 Flash**, which converts the raw signal into a natural-language explanation an operator can act on immediately, rather than a wall of numbers.
5. **Actionable recommendation** — the response includes a concrete next step: reroute to the nearest Tier-1 cold hub, flag for manual inspection, or continue monitoring.

This is what separates a *decision intelligence platform* from a *dashboard*: the system doesn't stop at "temperature is high" — it explains the likely cause, quantifies the risk, and tells you what to do about it.

<br>

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Frontend — React + TypeScript + Vite] -->|REST calls| B[Flask API Layer]
    B --> C[Diagnostic Engine]
    C --> D[Risk Scoring Model]
    C --> E[Telemetry Aggregator]
    D --> F[Google Gemini 1.5 Flash]
    E --> F
    F --> G[Natural-Language Reasoning + Recommendation]
    G --> B
    B -->|JSON response| A
    A --> H[Firebase Auth]
    A --> I[Interactive Map + Charts]
```

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend (React)
    participant Auth as Firebase Auth
    participant API as Flask Backend

    U->>F: Enter credentials
    F->>Auth: signInWithEmailAndPassword()
    Auth-->>F: ID Token
    F->>API: Authenticated request (token)
    API-->>F: Authorized response
    F-->>U: Render dashboard
```

### Diagnostic Request Flow

```mermaid
flowchart LR
    T[Live/Simulated Telemetry] --> R[Risk Analysis Engine]
    R -->|risk >= 85%| G[Auto-Trigger Diagnostic Agent]
    R -->|risk < 85%| M[Continue Monitoring]
    G --> D[Deep Diagnostics: Compressor, Power, Cargo]
    D --> AI[Gemini 1.5 Flash Reasoning]
    AI --> REC[Recommendation Engine]
    REC --> UI[Dashboard Alert + Reroute Suggestion]
```

<br>

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| **React 18** | Component architecture and UI state management |
| **TypeScript** | Type safety across the entire frontend codebase |
| **Vite** | Fast dev server and optimized production build |
| **Tailwind CSS** | Utility-first styling system |
| **Shadcn UI** | Accessible, composable component primitives |
| **Framer Motion** | Diagnostic step animation and micro-interactions |

### Backend

| Technology | Purpose |
|---|---|
| **Python 3.12** | Core backend runtime |
| **Flask + Flask-CORS** | REST API layer serving the frontend |
| **Gunicorn** | Production WSGI server |
| **google-generativeai** | Gemini 1.5 Flash SDK integration |

### AI & Google Technologies

| Technology | Purpose |
|---|---|
| **Google Gemini 1.5 Flash** | Natural-language diagnostic reasoning and recommendations |
| **Google AI Studio** | API key provisioning and prompt iteration/testing |
| **Prompt Engineering** | Structured prompts that ground Gemini's output in real telemetry values rather than free-form guessing |

### Auth, Deployment & Infra

| Technology | Purpose |
|---|---|
| **Firebase Authentication** | Email/password login and session management |
| **Firebase Realtime Database** | Shipment/session state where applicable |
| **Render** | Hosting for both the static frontend and the Flask backend |
| **Google Cloud Run** | Alternate containerized deployment target for the backend |

<br>

---

## 🔍 Google Technologies Powering Cold Chain Wise

**Google Gemini 1.5 Flash** — chosen for its low-latency inference, which matters directly here: the diagnostic agent needs to reason and respond fast enough to feel real-time inside an operator-facing dashboard, not after a multi-second delay that breaks the "AI-at-work" experience the UI is built around.

**Google AI Studio** — used for provisioning the Gemini API key and iterating on the diagnostic prompt structure before wiring it into the Flask backend.

**Prompt Engineering** — the diagnostic prompts are deliberately structured to inject the actual telemetry values (temperature deltas, compressor status, distance-to-hub) directly into context, so Gemini's output is grounded in the specific shipment rather than generic advice.

**Firebase Authentication** — chosen for fast, reliable email/password auth with minimal backend overhead, letting the project focus engineering effort on the diagnostic engine rather than reinventing session management.

<br>

---

## 📈 Quantified Business Impact

Modeled against a mid-sized fleet of 100 trucks and $1.5B in annual throughput value:

| Metric | Annual Estimate | Core Logic |
|---|---|---|
| **Operational Efficiency** | **8,320 hours saved** | 80% automation of manual shipment monitoring labor |
| **Direct Cost Reduction** | **$45,000,000** | 60% reduction against a 5% baseline spoilage rate |
| **Revenue Recovery** | **$60,000,000** | 40% improvement in critical-event survival (shipments saved via early intervention) |
| **Total Financial Gain** | **$105M+ / year** | Combined savings from waste reduction and recovery |

> Assumptions: $1.5B annual throughput value, $50K average shipment value, 5 FTE monitoring staff baseline. These are illustrative model outputs based on the platform's assumptions, not audited financial figures.

<br>

---

## 📂 Project Structure

```
cold-chain-wise/
├── backend/                  # Flask API + Gemini diagnostic service
│   ├── app.py                # Flask application entrypoint (gunicorn app:app)
│   ├── requirements.txt      # Python dependencies
│   └── ...                   # Diagnostic + risk-scoring service modules
│
├── src/                       # React + TypeScript frontend
│   ├── components/            # UI components (Shadcn-based)
│   ├── pages/                 # Route-level views (Dashboard, Auth, etc.)
│   ├── lib/                   # Firebase config, API client, utilities
│   └── ...
│
├── public/                    # Static assets
├── data/                      # Simulation / seed data for demo shipments
├── supabase/                  # Supabase config (where used for auxiliary data)
├── aws/lambda/                # Serverless function(s) for auxiliary workloads
│
├── .env.example                # Environment variable template
├── package.json                 # Frontend dependencies + scripts
├── vite.config.ts                # Vite build configuration
├── tailwind.config.ts             # Tailwind theme configuration
└── README.md
```

<br>

---

## 🚀 Getting Started

### Prerequisites

1. **Firebase** — create a project at the [Firebase Console](https://console.firebase.google.com/), enable Email/Password Auth and Realtime Database.
2. **Gemini API Key** — get a free key from [Google AI Studio](https://aistudio.google.com/app/apikey).
3. **Node.js** and **Python 3.12** installed locally.

### Environment Variables

Frontend `.env` (project root):

```env
VITE_BACKEND_URL=http://localhost:5000
```

Backend `.env` (`backend/` directory):

```env
GOOGLE_API_KEY=your_gemini_api_key_here
```

### Run Locally

```bash
# Install frontend dependencies
npm install

# Runs frontend + Python backend concurrently
npm run dev
```

`npm run dev` spins up the Flask backend on port `5000` alongside the Vite dev server via `concurrently`, as configured in `package.json`.

<br>

---

## ☁️ Deployment

<details>
<summary><b>Backend (Render or Google Cloud Run)</b></summary>
<br>

1. Push the repository to GitHub.
2. On [Render](https://render.com) (or Google Cloud Run), create a new **Web Service**.
3. Set **Root Directory** to `backend`.
4. Set **Environment** to Python 3.
5. **Build Command:** `pip install -r requirements.txt`
6. **Start Command:** `gunicorn app:app`
7. Add `GOOGLE_API_KEY` to the environment variables.

</details>

<details>
<summary><b>Frontend (Render Static Site / GitHub Pages)</b></summary>
<br>

1. Create a new **Static Site** on Render.
2. Leave Root Directory blank.
3. **Build Command:** `npm install && npm run build`
4. **Publish Directory:** `dist`
5. Add `VITE_BACKEND_URL` pointing at your deployed backend URL.

</details>

<br>

---

## 🗺️ Roadmap / Future Architecture

The following are **planned, not yet implemented** — documented here to be transparent about the platform's direction rather than presented as shipped functionality.

| Planned Capability | Description |
|---|---|
| **Conversational AI Assistant** | A natural-language interface layered on top of the existing diagnostic agent, letting operators ask direct questions about a route, shipment, or risk score instead of reading dashboard cards. |
| **Persistent Memory Layer** | Long-term context retention across sessions, so the assistant can reference prior shipments and decisions rather than treating every query as stateless. Candidate approaches under evaluation include long-term contextual memory stores (e.g., **Recall**-style architectures) and knowledge-graph/semantic memory engines (e.g., **Cognee**-style architectures) used together — one for raw recall, one for structured relationships between entities like routes, hubs, and incidents. |
| **Explainability Layer** | Structured, auditable reasoning traces behind each Gemini-generated recommendation, beyond the current natural-language output. |
| **Multi-stop Route Optimization** | Extending the current single-leg risk model to full multi-stop route planning. |

<br>

---

## 👤 Author

**Anushka Jadhav**
Built as an AI-powered logistics decision-intelligence solution for modern cold chain challenges.

<br>

---

## 📄 License

Released under the [MIT License](LICENSE).

<div align="center">

**[⬆ Back to top](#-cold-chain-wise)**

</div>
