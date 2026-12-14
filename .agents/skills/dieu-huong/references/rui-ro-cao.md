# Rủi ro cao — HIGH / CRITICAL

> Before a stack-dependent step, apply `project-context.md`; agent/skill names in examples are used only when the project maps them correctly and availability is checked.


Common to every section below (R-117): USER omitted scope or acceptance and no `intent.md` yet → `brainstorming` first; then `writing-plans` (reason, risk, rollback — rollback goes in `rollback*`, R-133) → **USER approves before touching files**
→ do → a reviewer by diff type is mandatory (R-120) → PII/secret check (`docs-standards` › `data-sensitivity`) before commit.
When running a plan (`subagent-driven-development`): commit per the commit exception for running an approved plan (R-015).
The plan goes into `docs/artifact/<YYYY-MM-DD-HHMM-ten>/` (`plan.md` + `progress.md`), not the plugin's default folder (R-118).

## Module mới

New table + registering a new permission → HIGH.

0. A request combining **several independent modules** (each with its own data / users, dropping one does not mean rewriting
   the other) → before the plan, make a `module | responsibility | dependency` table + build order, dependencies one-way (two
   modules needing each other = one module). The USER approves the table, then plan each module in order.
1. Plan → USER approves → USER chooses the execution workflow (R-118).
2. Use the CRUD/integration workflow the project declares and has availability-checked; finish the project's permission requirement, then the contract gate, then the UI per fe.md if any. Use crud-module only when the project has exactly the combination and standard the skill requires; missing → report the dependency, do not use it as the default for every stack.
3. Data access per the installed stack skill; with BSSA, keep R-026: single-table CRUD uses the bulk API, no SP.
4. Check permissions with a **normal account**, not the admin role (which usually bypasses the permission filter).
5. A screen with UI → acceptance per the stack and environment conditions in `fe.md` › UI.

## SP và schema

HIGH.

1. Check whether an SP is needed per the stack standard; with BSSA, single-table CRUD uses no SP (R-026). When an SP is needed, call the declared, availability-checked schema/SP skill before writing.
2. Verify the real schema through the permitted MCP door before merge code/SP; do not trust old entities or SQL. With BSSA also apply R-082.
3. Choose the narrowest sufficient MCP door per the project config and R-017; apply R-009 when the stack rule defining this code is installed.
4. Store migrations/SP per the project convention; for a stack that defines R-025, apply R-025.
5. Verify DB operations through the MCP the project permits, with the right role and environment; a green build does not prove the data is right. Do not use a console or credentials to bypass the MCP door (R-017); with BSSA apply R-082 (one-time acceptance console). Tool missing → stop and report.

## Dữ liệu

UPDATE / INSERT of real data → HIGH · wide `DELETE` or touching PII → CRITICAL. Reading data only → flow #1 (`hoi-dap.md` › Tra cứu).

1. Choose the narrowest sufficient MCP door per the project config and R-017; apply R-009 when the matching stack rule is installed.
2. Wide `DELETE` / `DROP` / `TRUNCATE` → CRITICAL: plan + approval.

## Quyền

CRITICAL.

1. Propose first, wait for approval, then edit — especially a change that widens permissions (R-005, R-117). `quick-fix` is forbidden.
2. Verify the project's real permission-granting mechanism; test that a user who has not been granted permission cannot reach the endpoint. Apply the function/role table only if that is the mechanism the project uses.
3. Changing permissions → clear the permission cache per the project's mechanism.
4. Call the declared, availability-checked permission review skill; check the permission config/records match the project's mechanism before acceptance.
5. Verify with live tests; check with a normal account.

## Công khai

`[AllowAnonymous]` / lookup portal → CRITICAL.

1. Propose first, wait for approval (R-117).
2. The endpoint must sit behind a rate limit and must not return more PII than the lookup needs (`40-security`).
3. Test security properties per the project's API test skill.
4. Doubt "can this be public" → stop and ask.

## Cấu hình

`appsettings*`, Dockerfile, env → HIGH.

1. Per R-117 (shared configuration exception), `40-security`, R-005.
2. Verify JSON/YAML syntax (R-119). Do not read secret files (local gitignored config files).

## Shared files

Full conditions of R-005 — edit a shared file only when all four hold:

1. **Additive only**: No deletion or modification of existing logic, fields, or types.
2. **Strictly required**: Directly necessary for the in-scope feature to function.
3. **No security/contract impact**: Must NOT alter permissions, authorization scopes, security constants, feature flags, bypass validation, or break API contracts.
4. **Report before editing**: Must explicitly state the intended addition and its rationale before modifying the file.
