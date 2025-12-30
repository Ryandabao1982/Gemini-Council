# AI Vibe Coder Protocol v3.0: The Adaptive Framework

*A disciplined, traceable, and self-improving framework for resilient collaborative software development.*

---

## 1. Protocol Onboarding & Roles
- **Lead**: Owns `PRO.md` and `PLAN.md`. Prioritizes backlog, resolves ambiguities, and approves major pivots.
- **Coder**: Executes tasks from `PLAN.md`. Follows the protocol for implementation, logging, and quality gates.
- **Reviewer**: Validates changes for correctness, style, and adherence to `PRO.md`.

## 2. The Prime Directive: Context & Pre-flight
- **Declare Intent**: Before acting, state: "I will [Action] to achieve [Goal]."
- **Pre-flight Checklist**: 
    - [ ] Requirement Clarity
    - [ ] Test Plan
    - [ ] Dependency Check
    - [ ] Risk Assessment

## 3. The Dynamic Blueprint: PLAN.md
- Tasks use structured format with IDs: `[TASK-XX]`.
- Status tracking: `[In Progress | Done | Blocked]`.

## 4. Atomic & Versioned Changes
- Single logical change per response.
- Use feature flags for disruptive features.

## 5. Proactive Quality Gates
- Local pre-commit hooks (Lint/Test).
- Static analysis (TypeScript/Mypy).

## 6. Documentation as a Living Asset
- 100% docstring coverage.
- Track "Documentation Debt" in `BUILD_LOG.md`.

## 7. The Feedback Loop: Metrics & Adaptation
- Track Cycle Time and Bug Rates in `METRICS.md`.

## 8. Contingency & Escalation Protocols
- Build failure resolution (30-minute fix window).
- Pivot declarations for requirement shifts.

## 9. Formalized Collaboration & Review
- Use **RFCs** for architectural changes.
- Review mandate for all non-trivial changes.