# Rút luật từ nội dung skill

Find principles that **repeat in ≥ 2 skills** and that no rule has yet → candidates to present to the USER per `ghi-luat-moi.md` A3–A5.
Never write directly into `.apm/instructions/` before the USER ticks. Sources, render, review boundary: SKILL.md.

## 1. Gom

- Read the full text of the source rules `.apm/instructions/*.instructions.md` of every installed package.
- List the source skills `.apm/skills/*/SKILL.md` (with `references/`) and the description of each skill.
- More than 8 source skills → split into clusters by topic (read the descriptions); give each cluster to one `researcher` together with the full rule text.
  ≤ 8 → `main` reads them itself. Merge the results of all clusters, remove duplicates, then recount "≥ 2 skills" over the total: an idea seen once
  in each cluster still counts.

## 2. Lọc — giữ ứng viên khi đủ cả năm

1. It appears in ≥ 2 skills. Only one skill → leave it as it is in that skill.
2. It can be written as "do X" / "do not do Y", not as "X is important".
3. It can be said in one sentence: what breaks if it is ignored.
4. No rule has it yet — even when a rule says it in different words.
5. It is not yet in the current rules and has not been rejected on the kit (grep and `glab issue list` per `ghi-luat-moi.md` A2).
   Duplicate → do not present it; report the existing rule or issue.

Exclude: the obvious · knowledge specific to one stack (belongs in the skill or rule of that stack) · code examples, commands.

## 3. Kết luận cho mỗi ứng viên

| Kết luận | Làm gì |
|---|---|
| Thêm vào rule có sẵn | present the candidate; note the file + purpose |
| Sửa rule có sẵn (sai / thiếu) | present the candidate; note old sentence → new sentence + reason |
| Đã có `R-NNN` | do not present; recommend **removing the repeated passage in the skill**, replacing it with a pointer to `R-NNN` |
| Quá riêng | do not present; report which skill should keep it |

Every candidate must have all of: a concrete rule sentence · evidence from ≥ 2 skills · what breaks if ignored. "Add a security rule" is not enough.

## 4. Trình

Candidates follow `ghi-luat-moi.md` › A3, except `Nguồn` = `skill:<tên>›<mục>`, several sources joined with `+`. Present and tick per A4, distribute per A5.

Running directly in the kit repo: `Tầm` still follows the A3 test; a candidate with `Tầm` ≠ `project` that is ticked is written straight into the kit's `.apm/`
source after the USER ticks — not via `gui-len-kit.md` (the kit does not send issues to itself).
