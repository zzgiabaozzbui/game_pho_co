---
name: brainstorming
description: 'Clarify a new requirement before writing a plan — 2–3 options, intent / spec, C4 architecture. Use when the USER says "làm tính năng X", "thêm module", "thiết kế", "nghĩ cách làm", "C4", "kiến trúc tổng thể", "bức tranh lớn", "vẽ hệ thống", or a large feature whose scope is not yet fixed. Stress-testing an existing plan, terminology, ADR → skill grilling.'
---
<!-- Rút từ github.com/obra/superpowers · skills/brainstorming/ (MIT, © 2025 Jesse Vincent), bản 6.4.1; quyết định kỹ thuật (§1) và kiểm người làm (§5) theo bản 7.0.1; bản 7.0.2: câu hỏi vì sao, lọc câu hỏi, quyết định kỹ thuật đọc từ lời USER, trường hợp một cách (§1–2); danh mục soát §5 rút ý từ github.com/github/spec-kit · templates/commands/clarify.md (MIT, © GitHub, Inc.), bản 1.2.5. -->

# Thiết kế yêu cầu

The output is a shared understanding that the USER recognizes and can correct, and only then a plan. The risk level and the flow come from the `dieu-huong` table +
R-117; this skill does not reclassify them.

## Vào thẳng một phần

| USER cần | Mở | Dừng khi |
|---|---|---|
| C4, overall architecture, modelling a legacy system (flow #17) | `references/kien-truc.md` | USER approves the big picture |
| New requirement with no intent / spec yet | §1 onward | §6 |

Companion formats: `references/c4.md` (C4 diagrams in Mermaid, when drawing per `kien-truc.md`) · `references/discovery.md` (section of `research.md` at level 1).

Stress-testing an existing plan / design, terminology, `GLOSSARY.md`, ADR → call the Skill tool with `grilling`; do not do it here.
The USER names the target tool, or asks to write / edit a prompt for another AI tool → tell the USER to type `/viet-prompt`.

## 1 · Hiểu

Do steps 1–5 in order; the bullets after them apply throughout §1.

1. Read the repo state first (files, docs, recent commits). A question that code can answer → read the code yourself, do not ask. `intent.md` is
   already settled (flow #17, clarification) → read it; steps 3–4 ask only about what is still open.
2. The requirement covers several independent subsystems → say so right away, propose splitting into several tasks, and do one task at a time.
3. Why: a new requirement coming from §1 (not jumping straight to a part in the table above) where the requirement, `intent.md` and the roadmap do
   not state why it is needed → ask the why: one open chat question, with no options, not using the ask tool (an exception to "with a recommended
   answer" in `grilling` › Phỏng vấn). Ask it alone; step 4 waits for the answer.
4. Interview: call the Skill tool with `grilling`, section Phỏng vấn, to clarify intent, users and success criteria. The restate separates what the
   USER said from what the agent inferred (from code, assumptions) so that the USER can correct it. **Xong khi** the USER confirms the restate, or
   step 1 found a settled `intent.md` with nothing open.
5. The requirement adds, changes or connects a container (app, service, database, external system) or models a legacy system → follow
   `references/kien-truc.md` before §2.

Called from `dieu-huong` › Làm rõ → stop after step 5 and return there.

- Roadmap (`docs-standards` › `lo-trinh.md`, R-171): the project has `docs/du-an/lo-trinh.json` → `intent.md` proposes the
  `hang_muc` and `tieu_chi` that the mission serves. It has none, and the requirement is a new system or an upgrade of the whole system → propose once to create a roadmap (flow #20
  of `dieu-huong`) inside the next question asked with the ask tool (never the step 3 why question), unless it was already proposed in the session; the USER does not choose it → continue, do not ask again
  in the session.
- UI: the requirement is a new system with a UI, or the project has no design profile and the work adds a new screen → propose initializing
  a design system (flow #37 of `dieu-huong`, skill `thiet-ke-ui`) inside the next question asked with the ask tool (never the step 3 why question), unless it was already proposed in the
  session; the USER does not choose it, or the package `athena-ui-design` is not installed → continue, do not ask again in the session.
- Ask only when the answer changes what is built and neither the requirement nor the repo has answered it; do not re-ask what the USER already settled. Everything
  else → state the decision with its reason in the presentation sentence (§6). Reading more of the repo and how to present: main decides, then reports.
  The `Luồng` question, scope (R-001) and the §3 approval gate are still asked as before.
- Technical decisions (platform, language, library, storage): read them from the USER's words.
  - The USER named the exact approach → follow it; a concrete harm → R-125.
  - The USER asks about trade-offs → present options (§2).
  - The USER states only the outcome → pick a default that fits the repo, one line per choice in the presentation sentence (§6).
  - A choice that touches a HIGH / CRITICAL item of R-117, or changes the infrastructure of a running project → ask with the ask tool; do not merge it
    into the presentation sentence.

## 2 · Phương án

2–3 options, the recommended one first with its reason, each option stating its trade-offs. Drop what is not needed yet (YAGNI). The option-choice question is asked
with the ask tool. A flow, architecture, or relation of ≥ 3 components → ask "Vẽ sơ đồ?" before drawing (R-131); the diagram of
`references/kien-truc.md` needs no question. `research.md` already has an Options section from `references/kien-truc.md` level 1 → reuse
it, do not write a new one.

Only one reasonable way exists (the other ways are ruled out by constraints already stated: repo, intent, scope) → say so, name the constraint that rules out
each other way, and present a short design in the presentation sentence (§6); it still goes through §3–§5. Do not invent extra options to reach a count.

## 3 · Cổng duyệt theo giai đoạn

Approving the idea ≠ approving the spec ≠ approving the plan. Each USER agreement opens only the stage just presented; what does not exist yet
cannot be approved. Resume at the earliest stage that is not done.

The risk level only goes up: in doubt between two R-117 levels, take the higher one; if higher-level content shows up midway → stop, say so, and
raise the level. Never lower it midway. Within the same level, choose the workflow with the fewest steps that still meets the constraints (R-115); HIGH / CRITICAL
do not cut steps.

## 4 · Ghi hiện vật

Per R-092, the task's artifact folder:
- WHAT, scope, what is not done, acceptance → `intent.md` (no how-to).
- Technical HOW → `spec.md`, only when it matches the "Tạo khi" column of `style.md` (contract / schema change, BE + FE coordination, `references/kien-truc.md` level 2).
- Decisions → per `grilling` › `adr.md` › Khi nào ghi (ADR, a link in `decision.md`, or
  `Đã chốt`); when a spec exists, the spec points to the ADR.
- The rest is left for the plan to carry.

Do not commit on your own outside the task's artifact (R-015, R-118).

## 5 · Tự rà spec (không có spec thì rà `intent.md`)

1. Gaps: "TBD", "[TODO]" with no note of whom to ask.
2. Contradictions: two sections that say opposite things; architecture that does not match the feature description.
3. Scope: does it fit one plan, or must it be split.
4. Ambiguity: any sentence that reads two ways → pick one and state it clearly.
5. Coverage: check each category — scope and user roles · data (entities, identifiers, state lifecycle) · main
   flow and error / empty / loading states · non-functional (performance, security, logging) · external systems and when they fail ·
   edge cases (concurrency, limits) · terminology (`GLOSSARY.md`) · measurable done criteria. A category that applies but the artifact has not
   recorded → write `**[TODO]**` with the person who answers; a category that does not apply → collect it into one line
   `Không áp: <danh mục> (<lý do dẫn từ intent / scope>)` at the end of the artifact. An adjective that cannot be measured ("fast", "friendly")
   → ask the USER for a numeric threshold or write `**[TODO]**` with the person who answers; do not set a number yourself.

Fix in place. **Xong khi** each category in item 5 is recorded in the artifact, is a `**[TODO]**` with the person who answers, or
sits in the `Không áp` line with a reason cited from intent / scope.

**Kiểm người làm** — a `spec.md` exists, or the level is HIGH / CRITICAL, after the self-review: hand it to `researcher` (fresh context) per
`references/kiem-nguoi-lam.md`. Sort the questions it returns into three groups:
- **Already answered** in chat or in the repo → record in the artifact (the relevant spec section, otherwise `Đã chốt` at the end of `intent.md`).
- **Small** — the implementer can decide it without changing what is built → main decides it, writes one `Đã chốt` line at the end of `intent.md`,
  and states clearly that it is main's decision.
- **For the USER** — the answer changes what is built → ask the USER in one round (R-138), the most important question first.

One round only. A harness with no subagent → main reads the artifact itself in the implementer role. **Xong khi** each question has gone into a group,
the first two groups are recorded in the artifact, and the For-the-USER group has been asked.

## 6 · Dừng

Present the artifact path and ask the USER to approve; the same ask-tool call carries the ADR candidates (`grilling` › `adr.md` › Dò ADR). After approval → name the next step per the `dieu-huong` flow already chosen (plan flow →
`writing-plans`) and wait for the USER to choose; do not move on to writing a plan or writing code on your own.

## Ngụy biện

| Nghĩ | Thật |
|---|---|
| "It is small, skip the design" | For a small task, a two-sentence design in chat, and still wait for "yes" |
| "The USER approved the idea, write the spec and plan right away" | One approval per stage |
| "Midway I see it touches schema / permissions / PII, just finish" | Stop, say so, raise the R-117 level |
| "Put the how-to in intent to keep it short" | `intent.md` is WHAT only; the how-to goes in spec / ADR / plan |
| "The USER said just code it" | With no approved intent there is no code; a requirement that does not state why → the first question is the why (§1) |
