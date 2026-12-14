# Hỏi đáp · research · sự cố

> Before a stack-dependent step, apply `project-context.md`; agent/skill names in examples are used only when the project maps them correctly and availability is checked.


All four go on the research track (research-only work: no plan, TDD, commit, R-116).

## Tra cứu

1. main looks up by itself (R-115), chooses the tool (CodeGraph before grep when code must be understood, R-008); reads data through the project's configured read-role MCP door and R-017; applies R-009 when the stack rule defining this code is installed. Door missing → report and stop, do not connect another way on your own.
2. Answer with `file:line`.

CodeGraph tips (R-008):
- Understanding code includes dependencies, flows / features (handler, API, webhook, service → repository), vulnerability hunting, missing
  cases, permission bypass, side effects, impact of a change — e.g. "webhook có hổng logic không?".
- A grep leaks a match in source code and the next step is understanding logic → CodeGraph with that symbol/file first, then Read.
- `codegraph_callers`/`impact` return the line of the **function containing the call**, not the call line — need the exact line →
  `codegraph_explore` that function.
- Several indexes (e.g. BE and FE in separate sub-repos) → declare how to choose the index in the project info file (`00-project-<project>`); a wrong parameter gives an empty graph,
  **not** code that does not exist.
- `.codegraph/` missing, failing or stale → use a targeted `rg` and say that you fell back; MCP returns "No CodeGraph project" although the repo has an index → pass `projectPath` and retry.

## Research

1. Deep work, many files, architecture analysis → hand off to agent `researcher`; shallow → `main` reads itself. Many independent questions (none needs another's result) → several `researcher` in the same response, one question per agent, at most 4 agents per USER turn; needing more → state the reason and ask the USER before calling (model per R-007; an agent does not call an agent).
   Why: one session called 12 `researcher` in a single turn and the USER could not stop the cost in time (2026-11-10).
2. The prompt for `researcher` states "need to know X to decide Y".
3. Need to write to a file → create `intent.md` first (the question to decide, R-092), then `docs/artifact/<YYYY-MM-DD-HHMM-ten>/research.md`; call the Skill tool with `docs-standards` before writing. Writing `research.md` is still #1, no need to ask the flow.
4. Read 2–3 citations of the report before using its conclusion.

## Sự cố

1. Investigate first, no code change yet (R-116); call the Skill tool with `systematic-debugging`, run read-only steps only.
2. Suspect a data or credential leak → tell the USER immediately, ask the USER to rotate the credential before continuing; the agent does not rotate it itself (R-080).
3. Cause found → return to the flow table in `SKILL.md`, classify the fix by type of work (small fix, high risk…) before writing files.
4. State in the report whether the project has CI (per `00-project` or the repo's CI config); no CI → say plainly that the only evidence is local verify.

## Tổng quan dự án

"Dự án tới đâu", "xong chưa", "còn thiếu gì", "hạng mục / module nào" → read and answer per `docs-standards` ›
`lo-trinh.md` › Báo cáo. The project has no `docs/du-an/lo-trinh.json` → answer from the existing records (`00-project-<project>`,
`docs/kien-truc/c4.md`, `GLOSSARY.md`, `docs/adr/`, `intent.md` front matter), say plainly that there is no roadmap and suggest creating one (flow #20).
