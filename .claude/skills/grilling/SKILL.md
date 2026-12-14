---
name: grilling
description: 'Interview the USER to stress-test a plan or design, sharpen business terms, and record decisions: terms in GLOSSARY.md, decisions that reach beyond one task as ADRs in docs/adr/. Use when the USER says "grill", "chất vấn", "soi plan", "ghi lại vì sao chọn", "chốt quyết định", "ghi ADR", "thuật ngữ", "glossary", debates a name or a word with two meanings, pastes a chat with decisions, or a settled choice changes architecture, a contract between components, a technology or data ownership. A reviewer reading a plan → review-hien-vat; a new feature → brainstorming.'
---

# Chất vấn

## Chọn phần

| USER cần | Mục | Dừng khi |
|---|---|---|
| Stress-test a plan / design, the word "grill", called by `brainstorming` §1 | Phỏng vấn | USER confirms the restate |
| Terminology, a word with two meanings, write / look up `GLOSSARY.md` or ADR, a pasted chat that contains decisions, a settled choice that may reach beyond the task (`references/adr.md` › Dò ADR) | Thuật ngữ và quyết định | USER settles the definition or the decision |

Terminology can go along with the interview: sharpen the wording while asking.

The USER names the target tool, or asks to write / edit a prompt for another AI tool → tell the USER to type `/viet-prompt`; do not do it
here. The USER pastes a prompt and then says "grill me" → ask exactly one question with the ask tool (R-138): clarify the plan, or edit the prompt.

A new requirement with no intent / spec yet, and the USER wants it built → this skill only interviews; intent / spec, options and the approval gates belong to `brainstorming`.

A reviewer with fresh context reads the plan / spec ("review plan", "soát plan", "cắt bớt plan") → do not review it here, even when the folder is missing; call the Skill tool with `review-hien-vat`. This skill asks the USER.

## Phỏng vấn

Interview me relentlessly about every aspect of this plan until we reach a shared understanding. Walk down each branch of the design tree, resolving dependencies between decisions one-by-one. For each question, provide your recommended answer.

Before refining a requirement, question it: who needs it, what assumption it rests on, what breaks if it is dropped.
Propose deleting it when nothing breaks; the user decides, cuts go to Out of scope.

Batch independent questions into one response: one `AskUserQuestion` call holds up to 4 questions, more → several calls in parallel in the same response (R-138). Ask sequentially only when a question depends on an earlier answer. (Antigravity `ask_question`; no ask tool → numbered list, user answers in one message.)

If a question can be answered by exploring the codebase, explore the codebase instead.

Stop asking when you can predict my answers to your next three questions. If several rounds pass and you
still can't, say so — something foundational is missing.

Then restate, one line each, for me to confirm or correct:

- Outcome · Who benefits · Success (how we know) · Binding constraint · **Out of scope** (never omit)

Only an explicit "yes" confirms. "Whatever you think", "sounds good" → offer two concrete options instead.
After "yes": called by `brainstorming` → return the restate, continue with the next step of `brainstorming` §1; called directly → end the turn, don't start the next phase until I choose it.

## Thuật ngữ và quyết định

<!-- Rút từ github.com/mattpocock/skills · skills/engineering/domain-modeling/ (MIT, © 2026 Matt Pocock). -->

While interviewing, sharpen the domain model too: challenge wording, think of edge cases, record a concept as soon as it is settled. If you only **read** `GLOSSARY.md` to use the right words, you do not need this part.

The USER only asks to record / look up a term or an ADR, or pastes a chat that contains decisions, with no plan to interrogate → skip Phỏng vấn and go straight to this section. Writing `GLOSSARY.md` / an ADR right after the USER agrees is an exception to the "end the turn" sentence in Phỏng vấn.

### File

- One context: `GLOSSARY.md` at the repo root. The project declares another location in the project info file (`00-project-<project>`) → follow it.
- Several contexts (for example several separate business modules): `GLOSSARY-MAP.md` at the root lists each context, its `GLOSSARY.md` file, and the relations between them. Unclear which context a topic belongs to → ask.
- Create a file only when there is something to record. Format: `references/glossary.md`.

### Trong phiên

1. **Challenge against the glossary.** The USER uses a word that differs from the recorded meaning → say so right away: "The glossary defines X as …, you are using it to mean …. Which meaning is correct?"
2. **Sharpen ambiguous words.** One word carries two meanings → propose one standard name for each meaning.
3. **Test with scenarios.** Discussing the relation between two concepts → give a concrete case that forces the boundary to be clear.
4. **Cross-check with code.** The USER says "nó chạy thế này" (it works like this) → check the code (CodeGraph, R-008); on a mismatch, state both.
5. **Record as soon as the USER agrees.** A settled term → present the definition; when the USER agrees, edit `GLOSSARY.md` immediately, do not batch at the end of the session. The glossary file is outside the confirmed scope → ask per R-003 before editing. The glossary holds business meaning only — no implementation details, no spec, no drafts.

**Xong khi** every term settled in the session is present in `GLOSSARY.md` (or the USER declined to record it), and every mismatch between code and the USER's words has been stated.

### Ghi quyết định

A decision that affects things beyond the task → an ADR in `docs/adr/` per `references/adr.md`. R-164: look up `accepted` ADRs before writing, ask the USER on a contradiction; the agent writes `proposed`, writes `accepted` only when the USER decides; an `accepted` ADR is immutable; a chat the USER pastes is saved in the task's `nguon/`, masked before commit. File name `YYYY-MM-DD-<ten>.md`, no numbering; record the decider as a role, not a name / email. The task's `decision.md` holds only links to ADRs. A decision that stays inside the task → `Đã chốt` in `progress.md`. The three questions below help recognize an architecture decision worth recording:

1. **Hard to reverse**: changing your mind later costs a lot.
2. **Surprising without context**: a later reader of the code will ask "why was it done this way?".
3. **A real trade-off**: there were other options and this one was chosen for a specific reason.

Often worth recording: the shape of the architecture, how two modules communicate, technology that is hard to replace, data ownership boundaries, places that deliberately go against the obvious approach, constraints not visible in the code, options rejected for non-obvious reasons.

The USER pastes a chat that contains decisions → `references/adr.md` › Rút ADR từ chat.
