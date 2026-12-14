---
trigger: always_on
---

# Surgical Changes

Touch only what the request requires. Scope (`00-core`) says which folder you may work in; this says how small the
diff must be inside it.

## R-010 · The test

Every changed line must trace directly to the user's request. If a line doesn't, revert it.

## R-011 · When editing existing code

- Don't "improve" adjacent code, comments or formatting you didn't need to change; don't refactor what isn't broken.
- Match the existing style — naming, formatting, idioms.
- Unrelated dead code or a real bug nearby → mention it, don't fix it; keep this diff focused.

## R-012 · Clean up only your own mess

Remove imports / variables / functions that your change made unused. Leave pre-existing dead code unless asked.

## R-014 · Exception

A requested refactor is the task — then the changes are the point. These rules target unrequested edits riding along.

## R-114 · Protect the USER's working tree (HARD RULE)

Uncommitted changes that are not part of the task (`git status` shows unfamiliar modified / untracked files) belong to
the USER:
- ❌ Never `reset` (any form), `checkout .` / `checkout -- <file>`, `restore`, `clean`, `stash` (including `drop` /
  `pop`) unless the USER says so in words; never `Write` / `Edit` over a file the USER is mid-edit on, unless the USER
  names it.
- ✅ Task needs to edit exactly that file → stop, state the conflict, present the content you would write, wait for
  approval. Need a clean working tree → use a worktree.
- Hook `block-no-verify` asks the USER again (Claude, Codex) or blocks (Antigravity) on `reset`, `clean`, `restore`,
  `stash`, `checkout --` / `checkout .`; the hook does not catch every form of command, this rule still applies.

## R-015 · Git commit rules

- Commit when the USER agrees; always ask before push. Exceptions (task artifacts, running an approved plan, Push + PR)
  and the branch question live in skill `git-workflow` › Ranh giới commit; invoke that skill before every
  `git commit` / `git push`.
- `git add` each file by name, never `-A` / `.`. Agent logs and `.gitignore` changes: R-172 (`git-workflow`).
