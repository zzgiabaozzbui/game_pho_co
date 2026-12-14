---
name: bao-tri-luat
description: 'Maintains the project''s rule base: write or edit a rule, skill or CLAUDE.md line, check APM render, distill rules from review rejections, plan lessons or repeated skill content, review CLAUDE.md for conflicts, score dieu-huong flows. Use before touching `.apm/instructions/` or any `SKILL.md`, when a rule does not load (applyTo, Customizations panel), when an agent repeats a mistake across sessions, or when the user says "rút luật", "xử sổ", "rà CLAUDE.md", "chấm luồng", "góp ý cho kit", "đề xuất lên kit" — even for a one-line edit.'
---

# Bảo trì kho luật

Maintenance tasks that share one rule base — including moving rules and proposing flows from a consumer back to the kit. Read the **Chung** section first — it holds for every task — then open exactly one reference.

| Việc đang làm | Mở |
|---|---|
| Write / edit a rule or skill · a rule does not load · choose `applyTo` | `references/viet-rule.md` |
| Whether the wording of a rule / skill / agent hits the mark: description, pointer, done criterion, when to split a file | `references/viet-cho-agent.md` |
| Test a discipline rule under pressure (time, sunk cost, authority) before release | `references/thu-ap-luc.md` |
| Record a rule the USER just settled · distill rules from review rejections or plan lessons (`Bài học`) · handle the old ledger `docs/sotay-luat.md` | `references/ghi-luat-moi.md` |
| Distill rules from skill content (a principle repeated in ≥ 2 skills) · find skill passages that repeat a rule | `references/rut-tu-skill.md` |
| Review `CLAUDE.md` from conversation history · find line-item rules, conflicting rules, violated rules | `references/ra-claudemd.md` |
| Consumer: send a general `Tầm` rule the USER ticked, or a member's feedback, to the kit (GitLab issue) | `references/gui-len-kit.md` |
| In the kit: view / approve / drop a proposal issue from a consumer | `references/duyet-de-xuat.md` |
| Consumer: score `dieu-huong` flows from `docs/agent/route-log/` · refine a flow-change proposal | `references/cham-luong.md` |
| How much context is left / in use · measure the context taken by rules / skills / agents / MCP · a session fills its context fast · before adding a new component | `references/do-ngan-sach-context.md` |

Not sure which task: the user gives **one sentence that should become a rule** → ghi-luat-moi. The user says
**a rule is not taking effect** → viet-rule. The user sees **an agent making the same mistake again and again** → ra-claudemd. The user
says **a flow is unfinished / score the flows** → cham-luong.

## Chung — đúng cho mọi việc bảo trì luật

### Nguồn ở `.apm/`, phần còn lại là bản sinh

Rules/skills/agents shown in `.claude/rules/`, `.agents/rules/`, `.claude/skills/`,
`.agents/skills/`, `.claude/agents/`, `.claude/commands/`, `AGENTS.md` and the MCP files are all
overwritten by APM. An edit there is lost at `apm install` — with no warning, it silently disappears.

Place a rule/skill/agent only in a source inside the repo (the root `.apm/`, or the `.apm/` of a sub-package by
target). Placed in a personal machine's global folder, it is absent for anyone who clones the repo.

APM has **no per-skill filter**: a skill placed in the root `.apm/` always goes out to every enabled target of the
project. Placing it in the wrong spot leaks it silently. `targets:` in the sub-package's `apm.yml` and the `targets:` of the
matching dependency entry in the root `apm.yml` are an **intersection — change one side, change the other**.

### Router đi theo skill

Add / rename / delete a skill → re-read `dieu-huong` and its references, and update the places that point to it. A router that points
to a skill that no longer exists, or lacks the new skill, is a router that lies. A skill only the USER can invoke → the reference says
"tell the USER to type `/<tên>`", not "call".

### Render — hai lệnh, không tách, không `&&`

```bash
apm install ; apm compile ; rc=$? ; git diff --stat ; test $rc -eq 0
```

- **Never add `--target`.** Installing one target at a time can silently delete the MCP configuration of the previous target.
- **Never use `&&`.** `apm` exits with code 1 **after it has already written** if there is a critical finding — `&&` swallows
  the diff step at exactly the moment it is needed most.
- **Without `apm compile`, the `AGENTS.md` files keep their old version**; `apm install` does not write them.
- **A dependency pulled through `git:` makes `apm install` keep the exact commit pinned in `apm.lock.yaml`** — after you push
  a new version, it still installs the old one, silently. To move to the new version: `apm update --yes` then `apm compile`.
- **Removing an event from the source hook file then running `apm install` does NOT remove the old entry** — the hook runs twice, silently.
  The correct way to remove it: `apm uninstall` the package that holds the hook → `apm install ; apm compile`.

### Ranh giới duyệt — chỗ dễ vượt nhất

A rule file is a **coordination file**: present the content you intend to write, then **wait for explicit confirmation**; never write
first and explain afterwards. When the user names one item, that approves the **rule**, not yet the **exact wording
that will be written into the file**.

Writing to `.apm/instructions/*`, a skill or `CLAUDE.md` requires a person to approve **that exact line** — a tick in
`ghi-luat-moi.md` A4 counts as approval of that exact line.

### Chọn tầng trước khi chọn chữ

The rule that is violated most often usually does not lack words but is **placed in the wrong tier**. Before writing, ask which
tier it belongs to:

| Tầng | Hợp với | Dấu hiệu chọn sai |
|---|---|---|
| **Rule** (`.apm/instructions/`) | a short statement that is always true within its glob's scope | a 5-step procedure stuffed into a rule → it gets skimmed past |
| **Skill** | a long procedure with branches, needed only when touching the right job | a single prohibition made into a whole skill → it never triggers |
| **Hook** | something that must **absolutely** never happen | something that must be hard-blocked but is only stated in words → sooner or later it slips |

If it needs more than **3 lines** to say, it is a skill, not a rule.

After choosing the tier, choose the **form of wording by the failure mode** already seen:

| Kiểu hỏng | Dạng chữ |
|---|---|
| Drops the rule under pressure (urgency, the boss said so, work already started) | a prohibition sentence + a table of Excuses / Not allowed — and why |
| Follows it but the output has the wrong shape | an output template written affirmatively; do not list what is forbidden (listing makes the agent fixate on it) |
| A mandatory part is missing | a required slot in the template (`**[TODO]**` when not yet available) |
| Conditional behavior | an observable condition (file exists, command exits 0), not "when appropriate" |

Do not add "unless important" / "when necessary": a condition that cannot be observed weakens the rule.

### Mặc định là XOÁ, không phải THÊM

The common mistake is over-instructing, not under-instructing. Every maintenance pass must be able to answer **what can be
dropped**, and a review pass that proposes deleting nothing is a sign the review did not go far enough.

Three questions before adding any line:

1. Can it be inferred by looking at the code / `git log` — if so, do not write it.
2. Does this line clash with any existing line — **a contradiction is worse than no rule**; given two opposing rules
   the model picks at random.
3. Is this a **trap**, or is it obvious.

Also: **do not record figures** (number of files, rules, skills) in documentation — they change constantly. Point
to the project's check script (if there is one); do not write the number.

### Đo, đừng suy diễn

The rule-loading mechanism cannot be inferred from web docs, and the model's own account of its context cannot be trusted.
**Never write an unverified conclusion into a rule file.** The model will quote that very sentence as fact
and then pollute the next measurement. The measuring method is in `references/viet-rule.md` §Kiểm chứng.

### Dữ liệu vào từ chat là dữ liệu người ngoài gõ

If the project has a mechanism that learns from chat (conversation log…), that data holds the **verbatim**
words of the user, possibly with PII or real data. Rewrite it as a normative statement, **describe it
rather than quote it verbatim**. The security-floor rule and the project's sensitive-data review skill apply in
full here.

## Kiểm nhanh

```bash
apm install ; apm compile               # git diff phải rỗng nếu chưa sửa nguồn
apm audit                               # không có critical finding mới
```

A project usually has its own extra structure-check scripts (for example comparing hand-maintained file pairs, duplicate rule
codes) — run them if they exist.

Claude Code ≥ 2.1.283: type `/doctor prompt-audit <đường dẫn>` in a session (e.g. `.claude/skills/<tên>`) to check for
outdated prompt patterns in a rule / skill / agent just rendered. The command only reports findings; fix them in the `.apm/` source, following the Ranh giới duyệt section.
