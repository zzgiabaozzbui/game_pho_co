# Backend mức thường

> Before a stack-dependent step, apply `project-context.md`; agent/skill names in examples are used only when the project maps them correctly and availability is checked.

## CRUD thường

Add/edit a field or endpoint on a table and permission that **already exist** → MEDIUM (R-117). New table or new permission → `rui-ro-cao.md`.

1. Hand off to the BE dev agent that is mapped and availability-checked.
2. The mapped, availability-checked BE dev agent calls the BE standard skill (e.g. `backend-standards`) before the first line of code; about to write a helper → look up the shared library the standard skill points to (e.g. `backend-standards` › `bssa-api.md`). When `main` hands off the work, it does not load the skill itself.
3. Contract change → **BE first**; when done, list the new DTOs/endpoints to put in the FE dev agent's prompt per stack (`fe.md` › UI).
4. Verify: the full BE verify command declared in the project info (use verify-be only when mapped and installed); a diff touching Controller / middleware / auth / DTO → also run the live tests if any.
5. R-120 review (`dieu-huong` › `review-commit` › Review).

## Test

Standalone unit test → LOW (R-117).

1. Hand off to the BE dev agent that is mapped and availability-checked (writing tests is writing code, not a few mechanical lines); the prompt reminds it to call the project's API test skill (e.g. `api-testing-dotnet`). Permission / IDOR tests → also remind it of skill `kiem-thu` › `bao-mat.md`.
2. Red test first per skill `kiem-thu` (R-139), embedded while coding, not a separate workflow branch (R-115).
3. Run the project's verify command (with live tests if any). **Do not** type `--filter` yourself and report green, do not loosen the test to make it pass. Business logic from MEDIUM → also run mutation testing per the stack's test skill (e.g. `api-testing-dotnet` › the Mutation test section).
4. Report the result with verbatim output.
