# Frontend

> Before a stack-dependent step, apply `project-context.md`; agent/skill names in examples are used only when the project maps them correctly and availability is checked.

## UI

Level by content (R-117): CSS that does not change layout = LOW · simple UI = MEDIUM · showing real user PII = CRITICAL.

After the USER picks `#17`, write the intent, make a plan, and wait for the USER to approve the plan before handing off to a dev agent or editing code. The stack's FE dev agent calls the FE standard skill before code; a behavior change from MEDIUM needs a red test, failing for the right reason, before code. A tool or environment that lacks a step → tell the USER exactly which step is blocked, do not treat that step as done.

> Razor Pages, MVC or Blazor UI uses the agent and skill the project maps for that exact renderer; do not treat them as Vite/AntD or treat Razor Pages as Blazor. Verify covers build, matching behavior tests, a real-browser check, and a permission check if affected; a flow change still goes through ux-tester and the environment conditions below. Mapping or environment insufficient → report the blocked step, do not downgrade the role.

1. Pick the dev agent by stack in the table below; LOW ≤ 1 file, a few mechanical lines → `main` edits itself; mechanical changes spread over many files → `quick-fix` (the stack dev agent for business logic, API contract, schema/SP, permissions, architecture from MEDIUM; `quick-fix` for mechanical work).

   | Stack of the file to edit | Required package | Dev agent | Standard skill the writer calls |
   |---|---|---|---|
   | Vite + React + AntD | `athena-react-antd` | `fe-dev` | `frontend-standards` |
   | Next.js | `athena-nextjs` | `nextjs-dev` | `nextjs-standards` |
   | React Native / Expo | `athena-mobile-expo` | `expo-dev` | `expo-standards` |
   | Stack with no package (Vue, Angular, React without AntD, Razor, Blazor…) | — | local agent declared in `00-project` | local skill declared in `00-project` |

   - Determine the stack by the file to edit: multi-stack repo → the `Bản đồ stack` table (`project-context.md` › Repo nhiều stack), a task touching several stacks is split by stack; single-stack repo → `00-project` and the project config (e.g. `package.json`).
   - Agent / skill names in the table are used only when they match the project info and availability is checked; a project with a different mapping → check that mapping before calling.
   - Missing the matching package, or a stack with no package that `00-project` has not declared → tell the USER, do not pretend the agent / skill exists.
2. FE is a separate sub-repo (if the project declares so) → run `git -C <FE path>`, do not commit FE from the root repo.
3. **Work that changes what the user sees (from L1) → call the Skill tool with `thiet-ke-ui` (package `athena-ui-design`; missing → tell the USER) in the same turn as the FE standard skill, before the first line of code.** Whoever writes code calls the FE standard skill (e.g. `frontend-standards`) before the first line of code — the matching dev agent loads it itself, `main` loads it only when editing itself. The FE repo's `CLAUDE.md` beats everything else. Bugfix or behavior change from MEDIUM → red test first (R-139, skill `kiem-thu`).
   Levels L0–L3 are classified per §1 of `thiet-ke-ui`; main writes the level into the prompt for the dev agent. L0 work does not call it.
4. No hex color codes; a role without enough permission sees only masked PII (e.g. `001****4567`).
5. Lint/format and commit → `git-workflow`; a stack with its own gate → open that stack's reference there (Vite + React + AntD: `cua-chan-fe-vite-react-antd.md`).
6. Verify per stack with the project script. Vite/Next.js: typecheck + build + test, acceptance by opening a real browser. A changed flow (from MEDIUM) has e2e tests per skill `kiem-thu` › `e2e.md`; report done only when the project's e2e command is green. A new screen, flow, component or new direction (L2 / L3), or the USER asks whether the UI is good yet (P) → `main` hands off to `design-critic` (images) or `design-critic-web` (running screen) (package `athena-ui-design`, if installed) once
   there is something viewable, before `ux-tester`; classify issues of level 3–4 per R-117 before handing off a fix. A screen with a changed flow (from MEDIUM) → hand off to `ux-tester`
   once the screen runs in an environment the USER confirms accepts test data writes; classify the issues it reports per R-117 before handing off a fix.
   React Native/Expo: lint, typecheck, test, and try the affected Android/iOS on a device/emulator; do not accept native work via web preview.
   No confirmed environment, or no required device/emulator → tell the USER the testing limit, do not treat UX as accepted.

## Mockup

This section is only for a mockup / prototype made to look at or throw away, outside the product FE code. Finishing a mock / demo screen inside the real app is FE implementation (section UI; splits into ≥ 2 tasks → flow #17). The word "mock" or "demo" alone is not enough to choose this section.

1. A UI question → mockup per R-122: a few clearly different variants in the scratchpad / Artifact, not written into the real FE
   code folder. A logic / state question ("thử logic", "spike") → write the question into the task's `intent.md` (no task folder yet → create it per
   `docs-standards` › `style.md`), vet it with the Skill tool
   with `review-hien-vat` (force the normal case, the edge case, the case that should be forbidden). A mockup does not connect to the project DB; needing real data →
   ask the USER first. After the USER approves and asks anew, hand off to the stack dev agent to write the real code.
   A new design direction or design system initialization (#37) → variants per `thiet-ke-ui` › `khoi-tao-design-system.md`, `main` hands off to
   `design-critic` (package `athena-ui-design`, if installed) before the USER chooses.
