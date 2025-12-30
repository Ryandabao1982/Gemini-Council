# PRO.md: Gemini Council PRD

## 1. Vision
An orchestration layer for Google's Gemini models, enabling them to collaborate in a single group chat. This environment treats AI agents as a peer-reviewed "War Room" where specialized personas audit, refine, and manifest strategic solutions.

## 2. Expanded Council Roles
- **Scout**: The "Boots on the Ground." Uses search tools to bring empirical facts into the chamber.
- **Architect**: The "Mastermind." Synthesizes facts into strategy.
- **Project Manager**: The "Logistics Lead." Turns strategy into a timeline.
- **Specialist**: The "Skeptic." Audits for technical flaws and bias.
- **Chronicler**: The "Librarian." Keeps the context window lean and optimized.
- **Artist**: The "Visionary." Generates symbolic imagery.
- **Director**: The "Cineaste." Generates cinematic video manifests.
- **Orator**: The "Voice." Provides high-impact vocal delivery.

## 3. Core Features (v4.0.0 - Neural Synchrony)
- **Neural Shared Ledger**: A centralized, structured state object that persists key consensus points outside of raw chat history.
- **Asset Continuity**: Multi-modal handoffs (e.g., Artist image used as Director's first frame).
- **Structured Handoff Protocol**: Moving from regex tags to JSON-based orchestration metadata.
- **Neural Force Graph**: A visual representation of node interactions and baton-passing frequency.

## 4. V5.0 Horizon: The Autonomous Mesh
Future versions of the Council will focus on:
- **Parallel Execution**: Reducing cycle time by allowing non-dependent nodes to process simultaneously.
- **Persistent RAG Context**: Creating a "Long-term Neural Archive" using vector embeddings for cross-session intelligence.
- **Live Interaction**: Transitioning from turn-based text to continuous, real-time audio/video collaboration via the Gemini Live API.
- **Functional Autonomy**: Giving nodes the ability to interact with the real world through advanced tool usage (File systems, third-party APIs).

## 5. Technical Stack
- **Framework**: React 19 (ESM) + Tailwind CSS.
- **AI Core**: `@google/genai` (SDK v1.34+).
- **Communication**: Native streaming for all text-based nodes.
- **State**: React Context / Neural Ledger Hooks.
