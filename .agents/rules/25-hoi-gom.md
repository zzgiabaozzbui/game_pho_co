---
trigger: always_on
---

# Batched questions

## R-138 · Ask in one batch

- ≥ 2 questions need the USER's decision and a later question does not depend on an earlier one → ask them all in one
  response with the ask tool (Claude `AskUserQuestion` · Antigravity `ask_question`), each question with options, the
  recommendation first; more than 4 questions → several parallel calls. The `Luồng` question (`dieu-huong`) goes in
  the same call as the questions that do not depend on the flow, with no need to read the repo. Harness without an ask
  tool → a numbered list, the USER answers in one message.
- Option-choice questions (A/B/C) are not written as text in chat, except the "Vẽ sơ đồ?" / "Làm trang HTML tương
  tác?" line (R-131). Hook `ask-batch` blocks at most once per USER turn.

**Why:** asking one question per turn wastes tokens and is slow (2026-10-09).
