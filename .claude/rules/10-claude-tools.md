# Tool discipline

## R-008 · Source lookup — CodeGraph and text search in their own roles

- Need to understand code (behavior, symbol, caller/callee, flow, logic review) → CodeGraph before Read, even when grep is shorter (tool not loaded → `ToolSearch`). Do
  not grep / glob to locate code and then Read directly, do not use context grep to read logic. Only searching for text (static string, config, `.md`, `.sql`, JSON/YAML,
  file name) → `rg` / `grep`. Pass every question through this test yourself.
- Before the first lookup, check `.codegraph/` at the repo root. Missing, failing or stale → targeted `rg` and tell the USER. MCP reports "No CodeGraph project" while the
  repo has `.codegraph/` → pass `projectPath`. Tip: `dieu-huong` › `references/hoi-dap.md` › Tra cứu.
