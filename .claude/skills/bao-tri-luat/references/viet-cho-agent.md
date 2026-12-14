<!-- Rút từ github.com/mattpocock/skills · skills/productivity/writing-for-agents/ (MIT, © 2026 Matt Pocock). -->

# Viết cho agent

Applies to every text an agent reads: rule, skill, agent, `CLAUDE.md`, reference. The goal is not for the agent to produce the same result
every time, but to follow the **same process** every time. `viet-rule.md` covers the mechanics (frontmatter, `applyTo`, render); this file covers
the wording.

## Con trỏ

A **pointer** is a line that always sits in context, names content outside it and says when to reach for it: a skill's `description`,
a line "→ open references/...", a `CLAUDE.md` line that points to a file. The **wording of the pointer**, not the
target content, decides whether the agent reaches for it.

- Mandatory content that the agent often skips → sharpen the wording of the pointer first; if it still slips, only then pull the content into the main file. Example pointer: a line leading to an external reference file.
- Put trigger keywords at the **start of the sentence**.
- **One keyword per branch.** Synonyms for the same branch are one branch written twice — merge them.
- Drop the identifying part that the file body already says.

## Hai loại tải

- **Context load**: what is always loaded (always-on rules, `description`) costs tokens and attention every turn, whether or not it is used.
- **Cognitive load**: the person has to remember which files exist and when to type which one. It is not something to force down to 0 — it is the price of
  the person's right to decide; spend it where a person needs to judge, drop it where one does not.

Content behind a pointer costs only the pointer line. Content with no pointer lives only on the person's memory.

## Thứ bậc thông tin

A text consists of **steps** (work done in order) and **reference** (definitions, rules, facts). Put each piece in one tier:

1. **Steps in the file** — the main tier.
2. **Reference in the file** — read when needed; a flat list of equal rules is normal.
3. **Reference split into a separate file** — behind a pointer, loaded only when the pointer fires.

Split test: **every branch needs it → keep in the file; only a few branches need it → split behind a pointer.** Pushing down too little makes the main file
bloated; pushing down too much hides what the agent really needs. Reference wedged between steps makes the agent skip steps.

The definition, rules and exceptions of one concept go in **one section**, not scattered across several places. A file that is too long dilutes attention even if every line
is correct → split by branch or by sequence.

## Tiêu chí xong

End each step with a **done criterion** — a condition that tells the agent the step is finished (in the kit: the "**Xong khi** …" line).

- **Clear**: the agent can tell done from not done. A vague criterion ("understood") → the agent stops early because the later steps are pulling it. Fix in this order:
  sharpen the criterion first; if it is still vague and you see the agent really rushing → separate the later steps from view through
  a real context boundary (hand off to a subagent, handover). Calling another skill within the same turn removes nothing from context.
- **Demanding**: "every model that was edited is listed" forces more careful work than "list the changes". Demand pushes out the hidden digging the agent
  must do; it also applies to a text made entirely of reference ("apply every rule").

The best criterion is both checkable and demanding enough.

## Khi nào tách

Splitting one text into two spends one of the two kinds of load, so split only when it is worth it:

- **By sequence**: later steps make the agent rush the earlier step → split. Conversely, merging two chains of steps makes each step see
  the next step and stop early.
- **By invocation** (skills only): split into a separate skill when there is a distinct keyword the USER really types, or another skill
  must reach it. A new skill adds an always-loaded `description` — independent reach must be worth that.
- A skill that only the USER types by hand (`disable-model-invocation: true`) costs no context load but the person must remember it. Too many hand-typed
  skills → one map skill that lists them (like `dieu-huong`).
