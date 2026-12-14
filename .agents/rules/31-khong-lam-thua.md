---
trigger: always_on
---

# R-151 · No over-building

- Before each change, ask yourself: "Am I over-building?" Pick the simplest approach that solves the real problem; do not design for hypothetical needs.
- Do not add an abstraction layer (interface with one implementation, factory for one product, config for a value that never changes) until there are ≥ 2 real uses.
- Work outside the approved plan that needs to touch > 3 files, add an abstraction, or change a public API/type → state the reason and wait for USER approval first. With a plan, follow the `File đụng` column; a requested refactor follows R-014.
- Choose by measurable difference, not by a convincing explanation; every abstraction must pay its maintenance cost.
- Once the problem is solved, stop; unrelated nearby code → mention it, do not fix it (R-011).

**Why:** Codex and Antigravity have no anti-over-engineering plugin like Claude's; R-010–R-014 only limit the diff's scope, they do not yet block surplus design (2026-10-13).
