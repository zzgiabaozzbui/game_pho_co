# Review · commit

## Review

1. Choose the tier per R-120: a separate reviewer, fresh context, never reviewing your own diff. Reviewer by diff type: code → skill `review-code` (file selection,
   bundling, handing off to `code-reviewer`, finding verification) · rule/skill/agent/hook/`CLAUDE.md` → `rule-reviewer`.
2. When dispatching a reviewer pass the description + plan/spec + `BASE..HEAD`, not the session history. The USER asks to review a rule / skill / agent / hook
   with no diff → pass the file / folder path to `rule-reviewer` instead of `BASE..HEAD`. Code with no diff → ask the USER for the `BASE..HEAD` range;
   `main` does not review by itself. This includes the
   review round after each task of `subagent-driven-development`.
3. A finding is a hypothesis: read the cited place before fixing. Number of rounds (R-120): one review round. After fixing: a HIGH/CRITICAL task, or a rule diff with a CRITICAL/HIGH finding,
   gets one more confirmation round by a reviewer; other tasks → main reruns the check command (R-119), no second reviewer round.
   Plan review before approval (`writing-plans` §6) is one round only. A confirmation round that still has a CRITICAL/HIGH finding → stop,
   tell the USER the remaining findings; do not run round 3 on your own. A review by another plugin only supplements, never replaces (Claude: R-136). Why: an uncapped
   review–fix loop burns tokens without converging; Claude 5 models self-check their own work (2026-10-24).
   The USER rejects a finding → write 1 line into the task's `review.md` using the template
   `YYYY-MM-DD · <R- code or file#section> · why rejected`.
4. Handling findings:
   - Several reviewers / several dimensions → merge duplicate findings first: same file + same quoted code passage (do not compare line
     numbers — they differ between reviewers); keep the highest level. <!-- Derived from github.com/affaan-m/ecc · workflows/orch-review.workflow.js (MIT, © 2026 Affaan Mustafa), version 2.2.3. -->
   - Any item unclear → ask about all unclear items before fixing any (R-138); the items may be related.
   - Five checks before fixing: correct for this code · does it break something running · why does the current code do it this way · does it run on
     every platform / version the project supports · does the reviewer have enough context.
   - A reviewer demands "make it complete" → grep for real usages; nobody calls it → ask the USER to drop it (YAGNI) instead of adding more.
   - A finding looks wrong → mark `hoãn` or ask the USER with a technical reason; do not reject it yourself (only the USER rejects).
   - Fix order: blocking (breakage, security) → trivial (typos, imports) → complex (logic, refactor); run tests after each item, finish
     with a regression check.
   - Report one line per item: what was fixed, where. No thanks, no praise.

## Verify

Command by artifact type (R-119): code → the stack's verify skill (e.g. `verify-be`) · hook → selftest + compare the
copies · rules / skills in an APM package repo → the repo's structure check script (if any) + a scratch consumer installing a `path:` dependency
(`apm install ; apm compile ; apm audit`); `apm install` at the package repo root is not evidence (it pulls the remote version) ·
rules / skills in a consumer → `apm install ; apm compile ; apm audit` for the local `.apm/` · a screen users see changed (any flow or
dev agent, `node-dev` stacks included) → `main` follows `fe.md` › UI step 6 (thresholds, order, environment live there; `athena-ui-design`
not installed → tell the USER).

With `athena-claude` / `athena-agy` installed, hook `verify-gate` blocks the end of a turn once per USER turn when files
were edited, or a code-editing agent was dispatched, and no verify command ran after the last edit; off with
`ATHENA_VERIFY_GATE=off`.

| Claim | Evidence | Not enough |
|---|---|---|
| Tests green | output of this turn's test command: 0 failures | an earlier run, "chắc qua" |
| It builds | build command exits 0 | clean lint, log looks fine |
| Bug fixed | the test reproducing the original symptom is green | the code was changed |
| The regression test works | a red – green cycle (`kiem-thu` §5) | a test that was green once |
| Agent finished | `git diff` shows the right changes, main reran the command | the agent reports "xong" |
| Requirements met | check each acceptance line / "Xong khi" | tests green |

## Verify fail

1. Classify per R-119. Fix a regression: `systematic-debugging`, at most 2–3 rounds, within scope. Roll back only
   the part you changed (R-012, R-114).
2. Stuck → stop, keep the failing state, report 3 options: A keep fixing with a scope adjustment · B roll back your
   own part · C leave as is for the USER to look at.

## Chọn model và effort

Source rule: R-007 (`01-core-agent`).

- Claude: Sonnet for coding, research, everyday review; Haiku only for locating files/lines without conclusions and mechanical
  work. Handing off to Codex: Luna for narrow work, Sol for multi-step work (`phoi-hop-codex`).
- An agent with no pinned model → specify the model when the harness supports it; not supported → report the limit, do not claim a cheaper
  model was used. Do not inherit an expensive model just for convenience: aliases, defaults and fallbacks can change the real model.
- Do not force a subagent to always be cheaper than the main session. Use only client versions and accounts
  that support it.
- Claude frontmatter does not replace Codex model/effort configuration.
- The default effort is the starting point for most work. Mechanical work can use `low`; hard work can raise
  one step at a time when there is evidence that more analysis or checking is needed. Verify the level actually applied and organization limits;
  do not assume every model supports the same levels.
- Before changing model/effort, check the prompt, scope, source, context, tools and environment errors. Understood correctly but skipped
  steps → consider raising effort. Still reasoning wrongly with enough context → propose a stronger permitted model to the USER; Opus for a subagent only when the USER names it (R-007). Repeated checking
  or working outside scope → clarify the stopping point first.
- When changing the Claude model, retry the new model's default effort. With Codex, keep the equivalent effort if supported
  then measure again. Do not treat the same effort name as the same amount of resources.
- Effort does not replace verification or widen scope.
- Plugin agent: cheap locating → `Explore` + `haiku`; forbidden models per R-007.
- Caveman (pinned `haiku`): `cavecrew-investigator` → `researcher` · `cavecrew-reviewer` → `code-reviewer`/`rule-reviewer` · `cavecrew-builder` → `quick-fix`.

## Subagent làm sai

Check the prompt, scope, source, context, tools and environment first. Change model/effort only on evidence and R-007.
Do not attribute every error to lack of capability or low effort. On rerun, keep the same acceptance criteria and record
the verification result.

## Commit

Commit · push · tag · release · config update → Skill tool with `git-workflow`.
