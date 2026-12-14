<!-- Nguồn: github.com/mattpocock/skills · skills/engineering/resolving-merge-conflicts (MIT, © 2026 Matt Pocock). Chỉnh cho hợp R-015, R-114, R-119. -->

# Giải conflict merge / rebase / cherry-pick

1. **Check the state**: `git status`, whether a merge or a rebase is in progress, which commit, which files conflict.
   The conflict comes from the work of a session / subagent that is still alive → let it resolve its own conflict, it knows the intent.
2. **Find the origin of each side**: `git log` / `git show` of the commits on both sides, the PR / ticket if there is one — understand why each change was made.
3. **Resolve hunk by hunk**: keep both intents when possible. Incompatible → choose the side that matches the goal of the merge, record the trade-off.
   Do not invent new behavior. A hunk whose intent cannot be inferred → stop, quote the hunk, ask the USER. `--abort` only when the USER says so.
4. **Run the project's automatic checks** (typecheck → test → format on the exact files) per R-119; fix what the merge broke.
5. **Finish**: `git add` each resolved file by name (never `-A` / `.`). Report to the USER the list of files + the trade-offs chosen;
   commit or `rebase --continue` when the USER agrees (R-015).
