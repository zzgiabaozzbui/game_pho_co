---
trigger: always_on
---

# Scope Rule

Applies before every other rule.

## R-001 · Define scope before coding

- Before editing any file, know which files/folders you may work in. Read-only tasks (lookup, research, review) need
  no scope confirmation.
- Scope unknown → ask the user first; do not guess or self-expand. Scope counts only when the user confirms it.
- User asks to see the approach first → report it, wait for approval, then edit.

## R-003 · Crossing the boundary requires permission

A task needs a file outside the confirmed scope → stop, name the file and why it is outside, ask, and edit only after
approval. User declines → advise in text only.

## R-004 · Forbidden without permission

"Necessary" or "convenient" is not permission, and approval of a related task does not extend to this file — ask by
name, wait for "yes".

## R-005 · Shared files are not automatically allowed

Shared files (`constants.ts`, `types/`, configs) are not exempt from scope. Edit only when the change is additive,
strictly required and has no security/contract impact, and report the addition and its rationale before editing.
Widening permissions, adding authorization constants or exposing sensitive data fields → explicit user approval first.
