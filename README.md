
# 🏛️ Gemini Council v4.0.0-NeuralSynchrony

[![Gemini 3](https://img.shields.io/badge/AI-Gemini%203-blue.svg)](https://ai.google.dev/)
[![Veo 3.1](https://img.shields.io/badge/Video-Veo%203.1-indigo.svg)](https://deepmind.google/technologies/veo/)
[![React 19](https://img.shields.io/badge/Framework-React%2019-61dafb.svg)](https://react.dev/)
[![Vibe Coder Protocol](https://img.shields.io/badge/Protocol-Vibe%20Coder%20v3.0-emerald.svg)](./PROTOCOL.md)

**Gemini Council** is a world-class multi-agent orchestration environment. It transforms the linear chatbot experience into a peer-reviewed "War Room" where specialized Google Gemini models collaborate, audit each other, and manifest complex strategic solutions through a shared neural ledger and persistent RAG memory.

---

## ✨ Key v4.0 Features

- **Neural Shared Ledger**: A persistent, structured state object that tracks consensus, strategic blueprints, and milestones across turns. Accessible in the **CORE** lab view.
- **Structured JSON Handoffs**: A robust communication protocol where nodes explicitly delegate tasks and provide rationale via deterministic JSON metadata.
- **Persistent RAG Context**: Integrated Long-term memory using `text-embedding-004`. The **Chronicler** automatically archives session data, allowing the **Scout** to retrieve semantic context from past interactions.
- **Asset Continuity**: Multi-modal "Asset Bridges" allow the **Artist** to generate a conceptual frame which the **Director** automatically uses as a temporal starting point for video rendering.
- **Decoupled Architecture**: High-performance React 19 structure separating the logic engine (`useCouncil`) from specialized view components (`CouncilView`, `DashboardView`).

---

## 🏛️ The Council Roster

| Role | Neural Signature | Technical Specialty |
| :--- | :--- | :--- |
| **The Scout** | `gemini-3-flash-preview` | **Grounding**: Real-time web intelligence, empirical retrieval, and RAG recall. |
| **The Architect** | `gemini-3-pro-preview` | **Synthesis**: Strategic reasoning, master frameworking, and logic synthesis. |
| **The Project Manager** | `gemini-3-flash-preview` | **Logistics**: Milestone tracking, timeline construction, and roadmap refinement. |
| **The Specialist** | `gemini-3-pro-preview` | **Audit**: Structural scrutiny, bias detection, and technical integrity checks. |
| **The Chronicler** | `gemini-flash-lite-latest` | **Memory**: Archive distillation and persistent neural state management. |
| **The Artist** | `gemini-2.5-flash-image` | **Visuals**: Symbolic manifestation of logic into 1K-4K cinematic imagery. |
| **The Director** | `veo-3.1-fast-generate-preview` | **Motion**: Cinematic temporal manifests (video) leveraging Asset Bridge frames. |
| **The Orator** | `gemini-2.5-flash-preview-tts` | **Voice**: High-impact vocal delivery of the final council consensus. |

---

## 🛠️ Modular Architecture

The application implements a **Decoupled Orchestration Pattern**:

1.  **The Brain (`useCouncil.ts`)**: A centralized state machine and logic engine that handles the neural queue, API communication, and audio synthesis.
2.  **The Context (`LedgerContext.tsx`)**: Global project state tracking core objectives and strategic blueprints.
3.  **The Views**:
    *   **Chamber (`CouncilView.tsx`)**: High-fidelity chat interface for real-time orchestration.
    *   **Lab (`DashboardView.tsx`)**: Strategic overview of the Ledger, Asset Bridge, and Archive stats.

---

## 🚀 Future Development

- **Parallel Neural Branching**: Allowing non-dependent agents (e.g., Artist and PM) to work simultaneously.
- **Live War Room**: Integration with the Gemini Live API for real-time voice debates between roles.
- **Neural Force Graph**: A visual D3.js or Canvas-based map of node interactions and baton-passing frequency.

---

## 📜 Compliance & Protocols

This project is governed by the [AI Vibe Coder Protocol v3.0](./PROTOCOL.md). Every architectural change is tracked in `BUILD_LOG.md` and measured in `METRICS.md` to ensure neural stability.
