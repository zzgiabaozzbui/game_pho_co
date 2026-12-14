---
trigger: always_on
---

# R-007 · Forbidden models

- Never choose or call any version of **Claude Fable** or **GPT Astra** on your own, including via alias, default, auto, fallback, advisor, subagent, automation, skill or
  inherited configuration. Use them only when the USER directly names that model for the current task; "use the strongest model", granting autonomy or a documentation
  recommendation is not an exception. Never edit configuration to open the way for a forbidden model.
- Keep the model and effort the USER specified. An alias, default or fallback may point to a forbidden model → verify the actual model before calling. Never call a
  forbidden model to test access.

# R-117 · Risk Gate — risk is measured by content, not by diff size

| Level | Includes |
|---|---|
| LOW | typo, internal rename, comment/format, CSS that does not change layout, standalone unit test, internal docs |
| MEDIUM | ordinary CRUD (add/edit a field, endpoint on a table + permission that **already exist**), internal logic that does not touch PII, local refactor that already has tests |
| HIGH | schema/migration/SP · shared configuration (`appsettings*`, Dockerfile, env) · new public endpoint or wide contract change · external integration, cache/queue · new CRUD module (new table + permission) |
| CRITICAL | auth/permission/role/claim · authentication/CORS/rate-limit configuration · real user PII · secret/credential/cert · wide `DROP` `TRUNCATE` `DELETE` · security/tenant boundary |

HIGH/CRITICAL require: `writing-plans` (reason, risk, rollback) → **USER approves before any file is touched** → check PII/secrets before commit. Exception: **shared
configuration** that the USER explicitly allows by name in chat → may be edited right away, skipping `writing-plans`. Does not apply to credentials / security values
(`40-security`) or any CRITICAL item.
