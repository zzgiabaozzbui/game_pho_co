---
name: phoi-hop-codex
description: Hand code work from Claude to Codex and receive the result — call codex-companion directly, split into waves, verify independently. Use when the USER says "để Codex làm", the plan has `Ai làm` set to codex, or Codex hangs / hits a sandbox error.
---

# Phối hợp Codex

Linking rules, not redefining them: R-007 (model; Astra is forbidden) · R-136 (plugin agent only when the USER names it) ·
R-119 (main re-verifies) · R-120 (`dieu-huong` › `review-commit` › Review) · R-015 (main commits).

## Làm theo thứ tự

1. **Check first.** The model in `~/.codex/config.toml` complies with R-007; `codex-companion status` shows no hung job; run
   one harmless command (`Get-Location` on PowerShell, `pwd` in other shells) to see that the sandbox works. On error →
   `references/bay-moi-truong.md`, do not hand off the work yet. **Xong khi:** all three checks pass; if any one fails, do not hand off the work.
2. **Measure real data before writing the prompt.** For work that reads logs or an external format: measure the shape on real data
   (key names only, no content) and put the measurement into the prompt. A fixture inferred from the plan makes tests green while the code is wrong in reality.
3. **Main calls directly**, not through the subagent `codex:codex-rescue`: it answers immediately, so the Codex turn gets cancelled.
   `codex-companion task --write --fresh --model <model> --prompt-file <file>`, run with `run_in_background`.
4. **Split into waves** by dependency, one call per wave. Main verifies and reviews after each wave; commit per R-015 (commit on its own
   only while running an approved plan; otherwise ask the USER).
5. **The prompt contains:** the plan section for the task, the shared constraints, the files that may be edited (including the report file), the measurements, how to self-check
   in the sandbox, the report template, "do not commit, do not edit the plan, do not ask unless stuck". The prompt must not contradict itself.
6. **Verify independently.** Main re-runs the original command and reads the output. The fail counts Codex reports from the sandbox are not used as
   evidence. A diff with files outside the scope → stop (R-003). If there is a finding → send it to Codex in a new prompt. **Xong khi:** the original command
   exits 0 and the diff is within the scope.
7. **Leave a trail.** The report records the Codex thread id; reopen it with `codex resume <id>`.

## Không được

| Nghĩ | Thật |
|---|---|
| "Going through `codex-rescue` is more convenient" | The Codex turn is cancelled after a few seconds, wasting tokens with no result |
| "Codex says it is green" | Main re-runs the original command; the Codex sandbox often reports false errors |
| "Kill all Codex processes to clean up" | The Codex app restarts them by itself; ask the USER before touching Codex processes or configuration |
