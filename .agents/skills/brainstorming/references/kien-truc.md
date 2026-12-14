# Kiến trúc trước plan

The output is a picture that the USER (in the BA role) can approve before the spec / plan is written. The risk level and the flow come from `dieu-huong` + R-117;
this reference only chooses the drawing level.

## 1 · Chọn mức

1. Adding, changing or connecting a container (app, service, database, external system), or the USER needs to model a legacy system? No → **Level 0**:
   do not draw, go back to the step that called here in `SKILL.md`.
2. Yes, and after reading the repo, clarifying the requirement still cannot tell the related systems, actors, in / out of scope → **Level 1 ·
   Discovery** (§2), exit it and then go to level 2.
3. Yes, and it can already be told → **Level 2 · C4** (§3).

State the chosen level and why in one line.

## 2 · Mức 1 · Discovery

No artifact folder yet → create it per R-092 (with `intent.md`) before writing. Write into the task's `research.md` per
`discovery.md`: overview diagram, main business flow, preliminary scope,
assumptions, open questions (marked blocking / non-blocking), ≥ 2 options with trade-offs.

Exit only when both hold: no open question of the blocking kind remains · the USER approves the picture. Not yet exited → ask the blocking questions in one batch (R-138),
update, present again. While not exited, do not go down to C4 and do not write a spec.

## 3 · Mức 2 · C4

Per `c4.md`:

1. Read `docs/kien-truc/c4.md` if it exists (the project declares another location in `00-project-<project>` → follow that). A legacy system with no
   model yet → build it from code with CodeGraph (R-008), and record the date the code was checked.
2. Draw Context + Container in Mermaid `flowchart` (do not use `C4Context`). Component only for a container that is changed, recorded in the task's `spec.md`. Do not draw the Code level.
3. Contract table: one row for each arrow between two containers. An arrow with no contract yet → write
   `**[TODO]** contract` in the Contract cell, and state it in the presentation sentence.
4. A sequence diagram for each main flow, every message between containers carrying a contract code that exists in the table. A message with no code →
   add a table row, or state the gap.
5. What changes against the live model → `spec.md`. `docs/kien-truc/c4.md` is updated in the same commit as the code that changes a container,
   not at design time. Modelling a legacy system without changing a container → write directly to `docs/kien-truc/c4.md` after the USER
   approves; outside the confirmed scope → ask per R-003; a file outside the task artifact is committed per R-015 (list it, wait for the USER to agree).
6. The project has no `docs/du-an/lo-trinh.json` and has just modelled the whole system (new or legacy) → in the presentation sentence, propose once
   to create a roadmap by the containers / modules just drawn (flow #20 of `dieu-huong`), unless it was already proposed in the session (e.g. at
   §1 of `SKILL.md`); the USER does not choose it → drop it, do not ask again in the session.

An architecture decision chosen while drawing → ADR per `grilling` › `adr.md`.

## 4 · Trình và dừng

Show the diagram in chat with the harness's drawing tool (if none, a Mermaid block), and do not ask "Vẽ sơ đồ?" (an exception in
R-131). Attach the artifact path and the list of gaps (arrows missing a contract, open questions), then ask the USER to approve with the ask
tool. After approval → go back to the next step in `SKILL.md`; called from `dieu-huong` only to draw / model → stop. Do not write a plan on your own.

## Ngụy biện

| Nghĩ | Thật |
|---|---|
| "Even a small feature gets a C4 to be safe" | Level 0 does not draw; an extra diagram costs tokens and nobody reads it |
| "There is a diagram, leave the contract to the dev" | An arrow with no contract is a gap; state it now, do not leave it until the contract gate when the plan runs |
| "Draw the Code level too for a full set" | Code is the source of truth at that level; a Code-level diagram is outdated by the next commit |
| "Edit `docs/kien-truc/c4.md` right away at design time" | The live model reflects the running system; update it in the same commit as the code that changes a container, except when modelling a legacy system (§3.5) |
| "Blocking questions remain but draw C4 first" | While Discovery is not exited, C4 is drawn on wrong assumptions |
