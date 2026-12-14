# Viết rule / skill cho agent

## Mục lục

- Frontmatter — mỗi công cụ một kiểu, thân bài giống hệt
- Cú pháp `globs` — đo bằng canary, sai là mất rule âm thầm
- Chọn trigger
- Giới hạn
- Vẫn giữ tay, ngoài phạm vi APM
- Kiểm chứng cơ chế
- Nguồn

Applies when editing a file in `.apm/instructions/`, or any `SKILL.md` — and when a rule **does not
load as expected**. The `.apm/` source, the render commands and the approval boundary are in SKILL.md and are not repeated
here.

## Frontmatter — mỗi công cụ một kiểu, thân bài giống hệt

| | Claude Code | Antigravity |
|---|---|---|
| Declare scope | `paths: ["app/be/**/*.cs"]` (an array is allowed) | `trigger:` + `globs:` |
| Trigger values | none | `always_on` · `glob` · `model_decision` · `manual` (@mention) |

The source writes **one** field, `applyTo`; APM translates it to `paths:` for Claude and `trigger: glob` + `globs:`
for Antigravity.

## Cú pháp `globs` — đo bằng canary, sai là mất rule âm thầm

The six rules below were **measured with behavior canaries**, not inferred from docs — the APM docs say the opposite in two places, and both
are wrong for Antigravity.

- **`applyTo` must have EXACTLY ONE glob** — not because several globs break, but because **APM cannot produce
  a form that both harnesses read**. Measured on a reference repo:
  - `"a,b"` → APM expands it to a **YAML array** for **both** targets. Claude receives `paths:` with exactly 2 patterns;
    Antigravity does not accept an array, so it drops the **whole file** from the Customizations panel, silently.
  - `"a;b"` → APM does not treat `;` as a separator, so it passes the string through as is. Antigravity can read it, while Claude
    receives **one** pattern containing `;` → **matches 0 files**, which also loses the rule silently.
- **Antigravity accepts `globs` only as a string.** Every list form is dropped — both the flow `["a"]` and the block
  sequence.
- **Glob matrix** — measured on both harnesses, each run using a brand-new rule (to avoid dedup) and a
  new file:

  | dạng | Antigravity | Claude Code |
  |---|---|---|
  | `**/*.tsx` literal | ✅ | ✅ |
  | `**/*.ts*` **star** | ✅ | ✅ |
  | `**/*.{ts,tsx,scss}` braces | ❌ | ✅ |
  | multiple globs (APM generates a list) | ❌ | ✅ |
  | `**/*.[!c]*s*` character class | ✅ | ❌ |
  | `docs/**/*.md` directory prefix | ❌ | ✅ |

  **Resulting rule: `applyTo` may use only `*`, and exactly ONE glob per file.** Need several extensions that `*` cannot
  merge → **add another instruction file**; do not try to cram them into one glob.

  A character class `[...]` works on Antigravity but is dead on Claude Code. A directory prefix is the other way
  round: dead on Antigravity, alive on Claude — a docs rule like `docs/**/*.md` can be silently dead
  for months for this reason.

- **Two method traps — getting either one wrong makes the measurement meaningless.**
  1. **A glob rule loads only when the agent OPERATES on a file, not when a tab is open.** The measuring prompt must
     include a step that really edits a file.
  2. **A rule is injected only ONCE per session (dedup, on both harnesses).** Re-measuring the same rule always returns
     "not present" even if the glob is correct. To re-measure a rule already injected: a **new session** (Antigravity) or a
     **subagent** (Claude Code).

- **How to measure whether a glob really matches.** `AGENTS.md` loads always-on and contains the verbatim
  rule body, so asking directly always "passes" falsely. You must hide `AGENTS.md` temporarily **after**
  `apm compile` (compile regenerates it) — and also hide copies in subfolders if they contain the rule being
  measured. Open the file under test, start a new chat, and ask about a detail only that rule has (planting a canary code in
  `.apm/instructions/` and then compiling is the cleanest way). Add one control run on a file that must **not** match — that run
  must return "not present"; that is the evidence `AGENTS.md` has really left the context.
  ⚠️ The canary file must be placed **in the folder it belongs to** or outside the repo: placed in the wrong spot, it can make APM
  generate an extra entry in the root `AGENTS.md`, pushing the always-on floor past the character cap.
- **No `applyTo` = always present.** APM generates a file with **no frontmatter** and folds the content into
  `AGENTS.md`; Antigravity receives it through `AGENTS.md`, not through a rule file.
- Several rules that match all load — reading a file of some type brings in every glob rule that matches that type.

## Chọn trigger

| Trigger | Dùng khi | Chi phí |
|---|---|---|
| `always_on` | The rule applies to **every** task, and must be short (scope, security, minimal diff) | Sits in context for the whole session |
| `glob` | The rule is tied to one file type — this is the default to choose | Only when a matching file is touched |
| `model_decision` | The rule is needed even when no file is touched (design discussion, review) | The `description` is the **only basis** for the model to decide to load → state what the rule does + when to use it, never state the pattern |
| `manual` | A rarely used rule, invoked by hand with `@tên-rule` | 0 |

**APM cannot generate `model_decision`.** A rule that needs a topic-based loading path becomes a **skill** —
the same progressive-disclosure mechanism (name + `description` enter context first, the body loads when the model
chooses it). But that skill must have a **real body**: a skill that only points back to a rule is two hops for one
piece of content — consider dropping it if that is all it does.

No file touched and no skill invoked → the agent has only `AGENTS.md` + the always-on rules.

## Giới hạn

- **12.000 characters** per rule file (the Content box in the Antigravity UI counts it exactly); the excess is dropped without
  warning. Stop early at ~10.000 to leave room for more rules (a project may build its own check script).
- Skill: the frontmatter has only `name` + `description`; `description` is the **only selector** —
  `when_to_use`, `allowed-tools`, `effort` are Claude fields, and Antigravity silently ignores them.
- A skill's `description` decides whether it gets invoked. The model tends to **under-invoke**, so
  write it a little "pushy": list the concrete symptoms the user will type, not just the general topic. State **when** to use it and the phrases the USER types; **do not summarize the steps** — the agent follows the summary and skips the skill body (real case: a description "review between tasks" made the agent review once instead of twice). New skill: description ≤ 300 characters. A skill that existed before this cap keeps ≤ 1.024 characters (the Anthropic standard); do not trim it to fit 300.
- A long SKILL.md → split into `references/` and point clearly to when to read which file — the body loads in full
  every time the skill triggers, while a reference costs tokens only when really opened.
- A new rule has a **Why** line (a specific incident or harm). With a reason the agent can apply it to cases not yet seen;
  with only a prohibition it works mechanically. Write by principle ("find duplicated code") instead of listing every case.
- A prohibition rule comes with **the correct alternative** ("không đổi tên event → giữ tên cũ, hoặc thêm event mới tương thích
  ngược"). Knowing only that something is forbidden, the agent either stops or invents a workaround.
- Add / edit a **review** rule (reviewer checklist, bug-trap skill) → add 3 cases to the `evals/evals.json` of that skill/agent:
  one violation (must be caught) · one that looks similar but is safe (must not be reported) · one unrelated (the rule
  must not intrude). The eval of an **agent** goes in `bao-tri-luat/evals/<tên-agent>.json`, each case `diff` + `expected_findings`.
  No eval file yet → write `**[TODO] eval**` in the task's `progress.md` (old plan: `plan.md`; no plan → changelog), do not block the work.
  Run an eval: `node scripts/chay-eval.mjs <thư mục skill>` (prints only the hash, costs no tokens; only `--chay` calls the model, runs in a temp folder, with write/run-command tools turned off; paste the printed JSON as a new element of the outermost `results` array of `evals.json`, creating the array if it does not exist). A new eval case should have `phai_co` / `khong_co` (regex arrays) when the behavior can be checked by regex; if absent, the script writes `CHẤM TAY`.
- `evals/` in a skill folder is a kit convention: Anthropic's Agent Skills spec lists `scripts/`, `references/`, `assets/` as optional folders and does not mention `evals/`. Keep `evals/` next to the skill so `chay-eval.mjs` and the reviewer can find it; this file does not load into context. Test data in an eval is fabricated data (R-078).
- Create / edit the `description` of a skill → trigger evals with the skill `skill-creator`: sentences that must trigger (naming it · describing it without naming it · mixed with noisy context) and similar sentences that must **not** trigger. No `skill-creator` (a plugin outside the kit) → tell the USER, write
  `**[TODO] eval**`, do not block the work.

## Vẫn giữ tay, ngoài phạm vi APM

`.agents/agents/` (Antigravity has no `agents` primitive) · the hook scripts `.mjs` + the part of `.claude/settings.json` outside `hooks` ·
an MCP server with a key inside `args` (variable substitution exists only in `env` and
`headers`, so a key in `args` cannot pass through APM).

## Kiểm chứng cơ chế

Three trustworthy ways to measure, in priority order:

1. **Edit through the tool's UI, then read back the file it just wrote** — the most accurate way to get the exact syntax.
2. **A canary with a control variable**: plant a secret code in a rule, together with an `always_on` rule as a control to
   know a real reload happened. For more certainty use a **behavior canary** — a rule that forces the answer to start with
   a token; it is immune to the model reporting wrongly.
3. **The Customizations panel**: a rule that does not appear there is **not registered** — quite different from being
   registered but not loaded. These two faults need two different fixes.

## Nguồn

The table mapping `applyTo` → each tool's frontmatter (Antigravity uses the same transform as Windsurf):
<https://microsoft.github.io/apm/producer/author-primitives/instructions-and-agents/>.
