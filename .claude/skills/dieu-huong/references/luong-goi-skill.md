# Luồng gọi skill — làm rõ · plan · luật · tài liệu

> Before a stack-dependent step, apply `project-context.md`; agent/skill names in examples are used only when the project maps them correctly and availability is checked.

## Làm rõ

1. Scope unclear → **must ask first**, do not guess, do not widen on your own (R-001).
2. Call the Skill tool with `brainstorming`, §1 only (it calls `grilling` › Phỏng vấn).
3. Business unclear → read the project's business documents first; still ambiguous → stop and ask.
4. Once settled → put the scope in the `## Scope` section of `intent.md`; with a plan, the "File đụng" column gets more detail.
5. Return to the flow table in `SKILL.md`, classify the now-clear request into the matching flow.

## Plan

No plan yet → call the Skill tool with `brainstorming`, then `writing-plans` (R-118). Artifacts go into
`docs/artifact/<YYYY-MM-DD-HHMM-ten>/` (chain intent → spec? → plan + progress, R-092), call `docs-standards` before writing.
The agent **proposes** how to run (`/subagent-driven-development`, hand off to agents or inline), the USER chooses (R-118). Do not move from plan to execution phase on your own.

USER approval points: settle the scope (Làm rõ) · approve the spec when there is one, approve the plan · after review, before commit — when running a plan (`subagent-driven-development`), plan approval replaces per-commit approval (R-015). The boundary between steps is where the context decision happens — `ranh-gioi-phase.md`.

Plan with FE → also open `fe.md` › UI.

### Một phía

BE only, FE only, or rules / hooks / docs only. Plan approved → the plan-approval question of `writing-plans` asks how to run (hand off to agents /
inline / run later), the ask mode, the branch; run later → the USER types `/subagent-driven-development <artifact folder>` or says "chạy plan".
`subagent-driven-development` checks before running, hands off work per the `Ai làm` column, R-120 review (`dieu-huong` › `review-commit` › Review), commits per task, final review.

### Hai phía

BE + FE or a contract change. Same as Một phía; `subagent-driven-development` adds a contract gate between BE and FE.

## Luật

Every section goes through skill `bao-tri-luat` — it is the detailed source, this section is only the order of work.

### Sửa luật

Rule, skill, agent, command, `CLAUDE.md`, hook.

1. Call the Skill tool with `bao-tri-luat`, follow the Chung section, open reference `viet-rule.md`.
2. A new rule, skill, agent or hook, and the USER omitted scope or acceptance and no `intent.md` yet → call the Skill tool with `brainstorming` before writing `intent.md`.
3. Present the content to be written, wait for the USER to approve the wording, then write.
4. Committing a rule needs the USER's agreement (R-015). When running a plan (`subagent-driven-development`): the wording is verbatim in the
   plan the USER approved → follow the commit exception for running an approved plan (R-015); not there → stop the task, wait for the USER to approve the
   wording before writing.

### Rút luật

1. Call the Skill tool with `bao-tri-luat`, open reference `ghi-luat-moi.md`. Extracting from skill content (a principle repeated in
   ≥ 2 skills, a skill passage that repeats a rule) → open `rut-tu-skill.md` instead.
2. Rewrite chat signals as normative statements — describe, **do not** quote verbatim (may contain PII).
3. The USER ticks a candidate once; the tick is approval, distribute immediately (R-018): a general `Tầm` becomes an issue on the kit, `project`
   goes into the project's `.apm/`.

### Chấm luồng

1. Call the Skill tool with `bao-tri-luat`, open reference `cham-luong.md`.
2. Each scoring pass: one proposal; present it to the USER before sending to the kit.

### APM

1. Kit repo: call the Skill tool with `apm-usage` (package `kit-dev`). Consumer: look up `apm <command> --help`. Render per
   `bao-tri-luat` › Render.
2. Do not declare MCP keys in `apm.yml`.

## Tài liệu

1. Business documents → the project's BA command/skill (if any). Other documents → `docs-standards` › style.
2. Look for an existing file **before** creating a new one; do not create a `-v2` copy (R-076).
3. Call the Skill tool with `docs-standards` before writing any `.md`, follow style + data-sensitivity.
4. Update `docs/INDEX.md` (R-077) — touch only the task's own line; the project's repo check script (if any) must be green.
5. Verify: `.md` syntax + internal links (R-119). Commit per R-015 (the task's artifacts commit by themselves; other files wait for the USER); always ask before push.
